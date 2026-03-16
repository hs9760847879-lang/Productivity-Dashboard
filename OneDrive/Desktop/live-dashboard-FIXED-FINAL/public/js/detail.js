/**
 * Detail Page Logic
 * Shared functionality for all KPI detail pages
 */

class DetailPage {
    constructor(metricType) {
        this.metricType = metricType;
        this.data = null;
        this.filteredData = null;
        
        console.log('DetailPage initialized for:', metricType);
    }

    /**
     * Initialize detail page
     */
    async init() {
        console.log('DetailPage.init() called');
        
        // Require authentication
        if (!auth.requireAuth()) {
            console.error('Authentication failed');
            return;
        }

        // Check if admin (detail pages are admin-only)
        if (!auth.hasPermission('canClickKPI')) {
            console.error('User does not have canClickKPI permission');
            Utils.showToast('Access denied. Detail pages are admin-only.', 'error');
            setTimeout(() => {
                window.location.href = '/dashboard.html';
            }, 2000);
            return;
        }

        console.log('Permission check passed');

        // Apply role-based restrictions
        auth.applyUIRestrictions();
        auth.updateUserDisplay();

        // Setup event listeners FIRST
        this.setupEventListeners();
        console.log('Event listeners setup complete');

        // Load data
        await this.loadData();
    }

    /**
     * Load data from Google Sheets
     */
    async loadData() {
        try {
            console.log('Starting data load...');
            Utils.showLoading('Loading data...');

            // Fetch main data
            console.log('Calling sheetsAPI.getMainData()...');
            this.data = await sheetsAPI.getMainData();
            console.log('Data loaded:', this.data);
            
            this.filteredData = this.data;

            // Set empty dates (show ALL data by default)
            this.setDefaultDateRange();

            // Update display
            console.log('Updating displays...');
            this.updateChart();
            this.updateTable();
            this.updateSummary();

            Utils.hideLoading();
            console.log('Data load complete');
        } catch (error) {
            console.error('Failed to load detail data:', error);
            Utils.hideLoading();
            Utils.showToast('Failed to load data: ' + error.message, 'error');
        }
    }

    /**
     * Set default date range (empty = show ALL data)
     */
    setDefaultDateRange() {
        const startInput = document.getElementById('filter-start-date');
        const endInput = document.getElementById('filter-end-date');

        console.log('Setting default date range (empty)');
        
        // Leave empty to show ALL data by default
        if (startInput) {
            startInput.value = '';
            console.log('Start date cleared');
        }
        if (endInput) {
            endInput.value = '';
            console.log('End date cleared');
        }
    }

    /**
     * Apply date filter
     */
    applyFilter() {
        console.log('Apply filter clicked');
        
        const startDate = document.getElementById('filter-start-date').value;
        const endDate = document.getElementById('filter-end-date').value;

        console.log('Filter dates:', startDate, endDate);

        if (!startDate || !endDate) {
            Utils.showToast('Please select both start and end dates', 'warning');
            return;
        }

        if (!Utils.validateDateRange(startDate, endDate)) {
            console.error('Invalid date range');
            return;
        }

        try {
            console.log('Filtering data...');
            
            // Filter data
            this.filteredData = sheetsAPI.filterByDateRange(this.data, startDate, endDate);
            console.log('Filtered data:', this.filteredData);

            // Update displays
            this.updateChart();
            this.updateTable();
            this.updateSummary();

            Utils.showToast(`Showing data from ${Utils.formatDateRange(startDate, endDate)}`, 'success');
        } catch (error) {
            console.error('Filter error:', error);
            Utils.showToast('Failed to apply filter: ' + error.message, 'error');
        }
    }

    /**
     * Clear filters
     */
    clearFilter() {
        console.log('Clear filter clicked');
        
        this.filteredData = this.data;
        this.setDefaultDateRange();
        this.updateChart();
        this.updateTable();
        this.updateSummary();
        
        Utils.showToast('Showing all data', 'info');
    }

    /**
     * Update chart
     */
    updateChart() {
        console.log('Updating chart...');
        
        const chartContainer = document.getElementById('chart-container');
        if (!chartContainer) {
            console.error('Chart container not found');
            return;
        }

        const dates = this.filteredData.dates;
        const values = this.filteredData.metrics[this.metricType] || [];

        console.log('Chart data - Dates:', dates.length, 'Values:', values.length);

        this.renderSimpleChart(dates, values);
    }

    /**
     * Render bar chart grouped by week
     */
    renderSimpleChart(dates, values) {
        const chartContainer = document.getElementById('chart-container');
        if (!chartContainer) return;

        // Group data by week
        const weeklyData = this.groupByWeek(dates, values);
        console.log('Weekly data:', weeklyData);
        
        if (weeklyData.length === 0) {
            chartContainer.innerHTML = '<p class="text-center text-slate-500 dark:text-slate-400 py-12">No data available for selected range</p>';
            return;
        }

        const maxValue = Math.max(...weeklyData.map(w => w.total), 1);
        console.log('Max weekly value:', maxValue);
        
        let html = '<div class="flex items-end justify-around gap-2 sm:gap-4 h-80 px-2 sm:px-4">';
        
        weeklyData.forEach(week => {
            const height = (week.total / maxValue) * 100;
            const barHeight = Math.max(height, 3); // Minimum 3% visibility
            
            html += `
                <div class="flex flex-col items-center flex-1 max-w-[140px]">
                    <div class="text-base sm:text-lg font-bold text-primary dark:text-orange-400 mb-2">
                        ${Utils.formatNumber(week.total)}
                    </div>
                    <div class="w-full bg-gradient-to-t from-primary to-primary/70 dark:from-orange-500 dark:to-orange-400 hover:from-primary/90 hover:to-primary/60 transition-all rounded-t-lg relative shadow-lg" 
                         style="height: ${barHeight}%"
                         title="${week.total} total for ${week.label}">
                    </div>
                    <div class="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-semibold mt-3 text-center">
                        ${week.label}
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        chartContainer.innerHTML = html;
        
        console.log('Chart rendered with', weeklyData.length, 'bars');
    }

    /**
     * Group data by week
     */
    groupByWeek(dates, values) {
        if (!dates || dates.length === 0) return [];

        const weeks = [];
        let currentWeek = null;
        let weekTotal = 0;
        let weekStart = null;
        let weekEnd = null;

        dates.forEach((dateStr, index) => {
            const date = new Date(dateStr);
            const weekNum = this.getWeekNumber(date);
            
            if (currentWeek === null || currentWeek !== weekNum) {
                // Start new week
                if (currentWeek !== null) {
                    weeks.push({
                        label: this.formatWeekLabel(weekStart, weekEnd),
                        total: weekTotal
                    });
                }
                currentWeek = weekNum;
                weekTotal = values[index] || 0;
                weekStart = date;
                weekEnd = date;
            } else {
                // Add to current week
                weekTotal += values[index] || 0;
                weekEnd = date;
            }
        });

        // Add last week
        if (currentWeek !== null) {
            weeks.push({
                label: this.formatWeekLabel(weekStart, weekEnd),
                total: weekTotal
            });
        }

        return weeks;
    }

    /**
     * Get week number for a date
     */
    getWeekNumber(date) {
        const onejan = new Date(date.getFullYear(), 0, 1);
        const millisecsInDay = 86400000;
        return Math.ceil((((date - onejan) / millisecsInDay) + onejan.getDay() + 1) / 7);
    }

    /**
     * Format week label
     */
    formatWeekLabel(startDate, endDate) {
        const start = startDate.getDate();
        const end = endDate.getDate();
        const month = startDate.toLocaleDateString('en-US', { month: 'short' });
        
        if (start === end) {
            return `${month} ${start}`;
        }
        return `${month} ${start}-${end}`;
    }

    /**
     * Update data table
     */
    updateTable() {
        console.log('Updating table...');
        
        const tableContainer = document.getElementById('detail-table-container');
        const tableBody = document.getElementById('detail-table-body');
        
        if (!tableContainer || !tableBody) {
            console.error('Table elements not found');
            return;
        }

        const dates = this.filteredData.dates;
        const values = this.filteredData.metrics[this.metricType] || [];

        // Check if date range is > 7 days
        const daysDiff = this.getDateRangeDays(dates);
        console.log('Date range days:', daysDiff);
        
        if (daysDiff <= 7) {
            // Hide table if range is 7 days or less
            tableContainer.style.display = 'none';
            console.log('Table hidden (range <= 7 days)');
            return;
        }

        // Show table
        tableContainer.style.display = 'block';
        console.log('Table shown (range > 7 days)');

        // Filter out future dates
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let html = '';
        let rowCount = 0;
        
        dates.forEach((date, index) => {
            const dateObj = new Date(date);
            dateObj.setHours(0, 0, 0, 0);
            
            // Skip future dates
            if (dateObj > today) {
                return;
            }

            const value = values[index] || 0;
            html += `
                <tr class="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td class="px-6 py-4 text-sm text-slate-900 dark:text-slate-100">${Utils.formatDate(date)}</td>
                    <td class="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-white">${Utils.formatNumber(value)}</td>
                    <td class="px-6 py-4">
                        <span class="px-3 py-1 rounded-full text-xs font-semibold ${
                            value > 0 ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800/50 dark:text-slate-400'
                        }">
                            ${value > 0 ? 'Active' : 'No Activity'}
                        </span>
                    </td>
                </tr>
            `;
            rowCount++;
        });

        tableBody.innerHTML = html || '<tr><td colspan="3" class="px-6 py-8 text-center text-slate-500 dark:text-slate-400">No data available</td></tr>';
        console.log('Table rendered with', rowCount, 'rows');
    }

    /**
     * Get number of days in date range
     */
    getDateRangeDays(dates) {
        if (!dates || dates.length === 0) return 0;
        
        const firstDate = new Date(dates[0]);
        const lastDate = new Date(dates[dates.length - 1]);
        
        const diffTime = Math.abs(lastDate - firstDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        return diffDays;
    }

    /**
     * Update summary stats (without active days)
     */
    updateSummary() {
        console.log('Updating summary...');
        
        const values = this.filteredData.metrics[this.metricType] || [];
        
        const total = values.reduce((sum, val) => sum + val, 0);
        const average = values.length > 0 ? Math.round(total / values.length) : 0;
        const max = Math.max(...values, 0);

        console.log('Summary - Total:', total, 'Avg:', average, 'Max:', max);

        // Update summary cards (only 3 now)
        this.updateSummaryCard('total-value', total);
        this.updateSummaryCard('average-value', average);
        this.updateSummaryCard('max-value', max);
    }

    /**
     * Update individual summary card
     */
    updateSummaryCard(cardId, value) {
        const element = document.getElementById(cardId);
        if (element) {
            element.textContent = Utils.formatNumber(value);
        } else {
            console.warn('Summary card not found:', cardId);
        }
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        console.log('Setting up event listeners...');
        
        // Apply filter button
        const applyBtn = document.getElementById('apply-filter');
        if (applyBtn) {
            applyBtn.addEventListener('click', () => {
                console.log('Apply filter button clicked');
                this.applyFilter();
            });
            console.log('Apply filter listener added');
        } else {
            console.error('Apply filter button not found');
        }

        // Clear filter button
        const clearBtn = document.getElementById('clear-filter');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                console.log('Clear filter button clicked');
                this.clearFilter();
            });
            console.log('Clear filter listener added');
        } else {
            console.error('Clear filter button not found');
        }

        // Export CSV button
        const exportBtn = document.getElementById('export-csv');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                console.log('Export CSV button clicked');
                this.exportCSV();
            });
            console.log('Export CSV listener added');
        } else {
            console.error('Export CSV button not found');
        }

        // Back to dashboard button
        const backBtn = document.getElementById('back-to-dashboard');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                console.log('Back button clicked');
                window.location.href = '/dashboard.html';
            });
            console.log('Back button listener added');
        } else {
            console.error('Back button not found');
        }

        // Logout button
        const logoutBtn = document.querySelector('[data-action="logout"]');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                console.log('Logout button clicked');
                auth.logout();
            });
            console.log('Logout listener added');
        } else {
            console.error('Logout button not found');
        }

        // Dark mode toggle
        const darkModeBtn = document.querySelector('[data-action="dark-mode"]');
        if (darkModeBtn) {
            darkModeBtn.addEventListener('click', () => {
                console.log('Dark mode button clicked');
                Utils.toggleDarkMode();
            });
            console.log('Dark mode listener added');
        } else {
            console.error('Dark mode button not found');
        }
    }

    /**
     * Export data to CSV
     */
    exportCSV() {
        console.log('Exporting CSV...');
        
        const dates = this.filteredData.dates;
        const values = this.filteredData.metrics[this.metricType] || [];

        const csvData = dates.map((date, index) => ({
            Date: date,
            Value: values[index] || 0
        }));

        const filename = `${this.metricType}-${Utils.getTodayDate()}.csv`;
        Utils.downloadCSV(csvData, filename);
        Utils.showToast('CSV exported successfully', 'success');
        
        console.log('CSV export complete:', filename);
    }

    /**
     * Get metric display name
     */
    getMetricName() {
        const names = {
            commissionUpdated: 'Total Commission Updated',
            commissionCreated: 'Total Commission Created',
            totalCommission: 'Total Commission',
            mailsAssigned: 'Mails Assigned',
            propertiesCreated: 'Properties Created',
            faqsUpdated: 'FAQs Updated',
            apiEnabled: 'API Enabled Properties',
            videoCreated: 'Videos Created',
            stagingProperties: 'Staging Properties'
        };
        return names[this.metricType] || this.metricType;
    }
}
