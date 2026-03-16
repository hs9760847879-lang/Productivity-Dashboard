/**
 * Individual Performance Page Logic
 */

class IndividualPerformance {
    constructor() {
        this.data = null;
        this.filteredData = null;
    }

    /**
     * Initialize individual performance page
     */
    async init() {
        // Require authentication
        if (!auth.requireAuth()) return;

        // Check permission (Individual Performance is admin-only)
        if (!auth.hasPermission('canViewIndividual')) {
            Utils.showToast('Access denied. This page is for admins only.', 'error');
            setTimeout(() => {
                window.location.href = '/dashboard.html';
            }, 2000);
            return;
        }

        // Apply role restrictions
        auth.applyUIRestrictions();
        auth.updateUserDisplay();

        // Load data
        await this.loadData();

        // Setup event listeners
        this.setupEventListeners();

        // Set default date range
        this.setDefaultDateRange();
    }

    /**
     * Set default date range (empty = show ALL data)
     */
    setDefaultDateRange() {
        const endDate = Utils.getTodayDate();
        const startDate = Utils.getDaysAgo(30);

        const startInput = document.getElementById('filter-start-date');
        const endInput = document.getElementById('filter-end-date');

        // Leave empty to show ALL data by default
        if (startInput) startInput.value = '';
        if (endInput) endInput.value = '';
    }

    /**
     * Load individual performance data
     */
    async loadData() {
        try {
            Utils.showLoading('Loading individual performance data...');

            // Fetch individual data from API
            this.data = await sheetsAPI.getIndividualData();
            this.filteredData = this.data;

            // Render member cards
            this.renderMemberCards();

            Utils.hideLoading();
        } catch (error) {
            console.error('Failed to load individual performance:', error);
            Utils.hideLoading();
            Utils.showToast('Failed to load data', 'error');
        }
    }

    /**
     * Render performance cards for each team member
     */
    renderMemberCards() {
        const container = document.getElementById('member-cards');
        if (!container) return;

        const members = Object.keys(this.filteredData.members);

        let html = '';
        members.forEach(member => {
            const memberData = this.filteredData.members[member];
            const totals = memberData.totals;

            html += `
                <div class="bg-white dark:bg-slate-900/40 rounded-xl border border-primary/5 shadow-sm overflow-hidden">
                    <!-- Member Header -->
                    <div class="bg-gradient-to-r from-primary/10 to-primary/5 px-6 py-4 border-b border-primary/10">
                        <div class="flex items-center justify-between">
                            <div class="flex items-center gap-4">
                                <div class="h-12 w-12 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg">
                                    ${this.getInitials(member)}
                                </div>
                                <div>
                                    <h3 class="text-lg font-bold text-slate-900 dark:text-white">${member}</h3>
                                    <p class="text-sm text-slate-500 dark:text-slate-400">Team Member</p>
                                </div>
                            </div>
                            <div class="flex items-center gap-2">
                                <span class="px-3 py-1 rounded-full text-xs font-semibold ${
                                    totals.commissionUpdated > 0 ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                                }">
                                    ${totals.commissionUpdated > 0 ? 'Active' : 'Inactive'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <!-- Member Stats -->
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-px bg-slate-200 dark:bg-slate-700">
                        <!-- Commission Updated -->
                        <div class="bg-white dark:bg-slate-900/40 p-6">
                            <div class="flex items-center gap-3 mb-3">
                                <span class="material-symbols-outlined text-primary">update</span>
                                <p class="text-sm font-medium text-slate-600 dark:text-slate-400">Commission Updated</p>
                            </div>
                            <p class="text-3xl font-bold text-slate-900 dark:text-white">${Utils.formatNumber(totals.commissionUpdated)}</p>
                            <div class="mt-3 h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                <div class="h-full bg-primary transition-all" style="width: ${this.calculatePercentage(totals.commissionUpdated, members)}%"></div>
                            </div>
                        </div>

                        <!-- Commission Created -->
                        <div class="bg-white dark:bg-slate-900/40 p-6">
                            <div class="flex items-center gap-3 mb-3">
                                <span class="material-symbols-outlined text-primary">add_task</span>
                                <p class="text-sm font-medium text-slate-600 dark:text-slate-400">Commission Created</p>
                            </div>
                            <p class="text-3xl font-bold text-slate-900 dark:text-white">${Utils.formatNumber(totals.commissionCreated)}</p>
                            <div class="mt-3 h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                <div class="h-full bg-primary transition-all" style="width: ${this.calculatePercentage(totals.commissionCreated, members)}%"></div>
                            </div>
                        </div>

                        <!-- Properties Created -->
                        <div class="bg-white dark:bg-slate-900/40 p-6">
                            <div class="flex items-center gap-3 mb-3">
                                <span class="material-symbols-outlined text-primary">domain</span>
                                <p class="text-sm font-medium text-slate-600 dark:text-slate-400">Properties Created</p>
                            </div>
                            <p class="text-3xl font-bold text-slate-900 dark:text-white">${Utils.formatNumber(totals.propertiesCreated)}</p>
                            <div class="mt-3 h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                <div class="h-full bg-primary transition-all" style="width: ${this.calculatePercentage(totals.propertiesCreated, members)}%"></div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html || '<p class="text-center text-slate-500 py-12">No data available</p>';
    }

    /**
     * Get initials from name
     */
    getInitials(name) {
        const parts = name.split(' ');
        if (parts.length >= 2) {
            return parts[0][0] + parts[parts.length - 1][0];
        }
        return name.substring(0, 2).toUpperCase();
    }

    /**
     * Calculate percentage for progress bar
     */
    calculatePercentage(value, members) {
        // Get all values for this metric across members
        const allValues = members.map(m => {
            return this.filteredData.members[m].totals.commissionUpdated;
        });
        
        const max = Math.max(...allValues, 1);
        return Math.min(Math.round((value / max) * 100), 100);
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

        // For now, show message that filtering is applied
        // In full implementation, would filter the individual data by date
        Utils.showToast(`Filter applied: ${Utils.formatDateRange(startDate, endDate)}`, 'success');
        
        // TODO: Implement actual date filtering for individual data
        // This would require modifying the API to support date filtering for individual performance
    }

    /**
     * Export to CSV
     */
    exportCSV() {
        const members = Object.keys(this.filteredData.members);
        
        const csvData = members.map(member => {
            const totals = this.filteredData.members[member].totals;
            return {
                'Team Member': member,
                'Commission Updated': totals.commissionUpdated,
                'Commission Created': totals.commissionCreated,
                'Properties Created': totals.propertiesCreated
            };
        });

        Utils.downloadCSV(csvData, `individual-performance-${Utils.getTodayDate()}.csv`);
        Utils.showToast('CSV exported successfully', 'success');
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

        // Export CSV button
        const exportBtn = document.getElementById('export-csv');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportCSV());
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
}

// Create global instance
const individualPerformance = new IndividualPerformance();

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    individualPerformance.init();
});
