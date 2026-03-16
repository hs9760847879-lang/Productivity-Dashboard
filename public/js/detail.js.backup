/**
 * Detail Page Logic
 * Shared functionality for all KPI detail pages
 */

class DetailPage {
    constructor(metricType) {
        this.metricType = metricType;
        this.data = null;
        this.filteredData = null;
    }

    /**
     * Initialize detail page
     */
    async init() {
        // Require authentication
        if (!auth.requireAuth()) return;

        // Check if admin (detail pages are admin-only)
        if (!auth.hasPermission('canClickKPI')) {
            Utils.showToast('Access denied. Detail pages are admin-only.', 'error');
            setTimeout(() => {
                window.location.href = '/dashboard.html';
            }, 2000);
            return;
        }

        // Apply role-based restrictions
        auth.applyUIRestrictions();
        auth.updateUserDisplay();

        // Load data
        await this.loadData();

        // Setup event listeners
        this.setupEventListeners();

        // Set default date range (last 30 days)
        this.setDefaultDateRange();
    }

    /**
     * Load data from Google Sheets
     */
    async loadData() {
        try {
            Utils.showLoading('Loading data...');

            // Fetch main data
            this.data = await sheetsAPI.getMainData();
            this.filteredData = this.data;

            // Update display
            this.updateChart();
            this.updateTable();
            this.updateSummary();

            Utils.hideLoading();
        } catch (error) {
            console.error('Failed to load detail data:', error);
            Utils.hideLoading();
            Utils.showToast('Failed to load data', 'error');
        }
    }

    /**
     * Set default date range
     */
    setDefaultDateRange() {
        const endDate = Utils.getTodayDate();
        const startDate = Utils.getDaysAgo(30);

        const startInput = document.getElementById('filter-start-date');
        const endInput = document.getElementById('filter-end-date');

        if (startInput) startInput.value = startDate;
        if (endInput) endInput.value = endDate;
    }

    /**
     * Apply date filter
     */
    applyFilter() {
        const startDate = document.getElementById('filter-start-date').value;
        const endDate = document.getElementById('filter-end-date').value;

        if (!startDate || !endDate) {
            Utils.showToast('Please select both start and end dates', 'warning');
            return;
        }

        if (!Utils.validateDateRange(startDate, endDate)) {
            return;
        }

        try {
            // Filter data
            this.filteredData = sheetsAPI.filterByDateRange(this.data, startDate, endDate);

            // Update displays
            this.updateChart();
            this.updateTable();
            this.updateSummary();

            Utils.showToast(`Showing data from ${Utils.formatDateRange(startDate, endDate)}`, 'success');
        } catch (error) {
            console.error('Filter error:', error);
            Utils.showToast('Failed to apply filter', 'error');
        }
    }

    /**
     * Clear filters
     */
    clearFilter() {
        this.filteredData = this.data;
        this.setDefaultDateRange();
        this.updateChart();
        this.updateTable();
        this.updateSummary();
        Utils.showToast('Filters cleared', 'info');
    }

    /**
     * Update chart
     */
    updateChart() {
        const chartCanvas = document.getElementById('detail-chart');
        if (!chartCanvas) return;

        const ctx = chartCanvas.getContext('2d');
        const dates = this.filteredData.dates;
        const values = this.filteredData.metrics[this.metricType] || [];

        // Destroy existing chart if any
        if (window.detailChart) {
            window.detailChart.destroy();
        }

        // Create new chart (using Chart.js if available)
        // For now, show simple bar representation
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
        
        if (weeklyData.length === 0) {
            chartContainer.innerHTML = '<p class="text-center text-slate-500 py-12">No data available for selected range</p>';
            return;
        }

        const maxValue = Math.max(...weeklyData.map(w => w.total), 1);
        
        let html = '<div class="flex items-end justify-around gap-4 h-80 px-4">';
        
        weeklyData.forEach(week => {
            const height = (week.total / maxValue) * 100;
            
            html += `
                <div class="flex flex-col items-center flex-1 max-w-[120px]">
                    <div class="text-sm font-semibold text-slate-900 dark:text-white mb-2">
                        ${Utils.formatNumber(week.total)}
                    </div>
                    <div class="w-full bg-primary hover:bg-primary/80 transition-all rounded-t-lg relative" 
                         style="height: ${Math.max(height, 5)}%"
                         title="${week.total} total">
                    </div>
                    <div class="text-xs text-slate-600 dark:text-slate-400 mt-2 text-center">
                        ${week.label}
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        chartContainer.innerHTML = html;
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
        const tableContainer = document.getElementById('detail-table-container');
        const tableBody = document.getElementById('detail-table-body');
        
        if (!tableContainer || !tableBody) return;

        const dates = this.filteredData.dates;
        const values = this.filteredData.metrics[this.metricType] || [];

        // Check if date range is > 7 days
        const daysDiff = this.getDateRangeDays(dates);
        
        if (daysDiff <= 7) {
            // Hide table if range is 7 days or less
            tableContainer.style.display = 'none';
            return;
        }

        // Show table
        tableContainer.style.display = 'block';

        // Filter out future dates
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let html = '';
        dates.forEach((date, index) => {
            const dateObj = new Date(date);
            dateObj.setHours(0, 0, 0, 0);
            
            // Skip future dates
            if (dateObj > today) {
                return;
            }

            const value = values[index] || 0;
            html += `
                <tr class="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800">
                    <td class="px-6 py-4 text-sm text-slate-900 dark:text-white">${Utils.formatDate(date)}</td>
                    <td class="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-white">${Utils.formatNumber(value)}</td>
                    <td class="px-6 py-4">
                        <span class="px-3 py-1 rounded-full text-xs font-semibold ${
                            value > 0 ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        }">
                            ${value > 0 ? 'Active' : 'No Activity'}
                        </span>
                    </td>
                </tr>
            `;
        });

        tableBody.innerHTML = html || '<tr><td colspan="3" class="px-6 py-8 text-center text-slate-500">No data available</td></tr>';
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
        const values = this.filteredData.metrics[this.metricType] || [];
        
        const total = values.reduce((sum, val) => sum + val, 0);
        const average = values.length > 0 ? Math.round(total / values.length) : 0;
        const max = Math.max(...values, 0);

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
        }
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Apply filter button
        const applyBtn = document.getElementById('apply-filter');
        if (applyBtn) {
            applyBtn.addEventListener('click', () => this.applyFilter());
        }

        // Clear filter button
        const clearBtn = document.getElementById('clear-filter');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearFilter());
        }

        // Export CSV button
        const exportBtn = document.getElementById('export-csv');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportCSV());
        }

        // Back to dashboard button
        const backBtn = document.getElementById('back-to-dashboard');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                window.location.href = '/dashboard.html';
            });
        }

        // Logout button
        const logoutBtn = document.querySelector('[data-action="logout"]');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => auth.logout());
        }

        // Dark mode toggle
        const darkModeBtn = document.querySelector('[data-action="dark-mode"]');
        if (darkModeBtn) {
            darkModeBtn.addEventListener('click', () => Utils.toggleDarkMode());
        }
    }

    /**
     * Export data to CSV
     */
    exportCSV() {
        const dates = this.filteredData.dates;
        const values = this.filteredData.metrics[this.metricType] || [];

        const csvData = dates.map((date, index) => ({
            Date: date,
            Value: values[index] || 0
        }));

        const filename = `${this.metricType}-${Utils.getTodayDate()}.csv`;
        Utils.downloadCSV(csvData, filename);
        Utils.showToast('CSV exported successfully', 'success');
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
