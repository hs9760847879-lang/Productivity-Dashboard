/**
 * Dashboard Main Logic
 * Handles KPI display, auto-refresh, and interactions
 */

class Dashboard {
    constructor() {
        this.data = null;
        this.refreshInterval = null;
        this.isLoading = false;
    }

    /**
     * Initialize dashboard
     */
    async init() {
        // Require authentication
        if (!auth.requireAuth()) return;

        // Apply role-based restrictions
        auth.applyUIRestrictions();
        auth.updateUserDisplay();

        // Load initial data
        await this.loadData();

        // Start auto-refresh
        this.startAutoRefresh();

        // Setup event listeners
        this.setupEventListeners();
    }

    /**
     * Load dashboard data from Google Sheets
     */
    async loadData() {
        if (this.isLoading) return;

        try {
            this.isLoading = true;
            this.showRefreshIndicator();

            // Fetch data from API
            this.data = await sheetsAPI.getMainData();

            // Update UI
            this.updateKPICards(this.data.totals);
            this.updateLastRefreshTime();

            this.hideRefreshIndicator();
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
            Utils.showToast('Failed to load data. Retrying...', 'error');
            this.hideRefreshIndicator();
        } finally {
            this.isLoading = false;
        }
    }

    /**
     * Update KPI card values
     */
    updateKPICards(totals) {
        // Total Commission Updated
        this.updateCard('commission-updated', totals.commissionUpdated);

        // Total Commission Created
        this.updateCard('commission-created', totals.commissionCreated);

        // Total Commission (Combined)
        this.updateCard('total-commission', totals.totalCommission);

        // Mails Assigned
        this.updateCard('mails-assigned', totals.mailsAssigned);

        // Properties Created
        this.updateCard('properties-created', totals.propertiesCreated);

        // FAQs Updated
        this.updateCard('faqs-updated', totals.faqsUpdated);

        // API Enabled Props
        this.updateCard('api-enabled', totals.apiEnabled);

        // Video Created
        this.updateCard('video-created', totals.videoCreated);

        // Staging Properties
        this.updateCard('staging-properties', totals.stagingProperties);
    }

    /**
     * Update individual KPI card
     */
    updateCard(cardId, value) {
        const element = document.querySelector(`[data-kpi="${cardId}"]`);
        if (element) {
            element.textContent = Utils.formatNumber(value);
            
            // Animate the update
            element.classList.add('scale-110');
            setTimeout(() => {
                element.classList.remove('scale-110');
            }, 300);
        }
    }

    /**
     * Start auto-refresh timer
     */
    startAutoRefresh() {
        // Clear any existing interval
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
        }

        // Set new interval
        this.refreshInterval = setInterval(() => {
            this.loadData();
        }, CONFIG.REFRESH_INTERVAL);

        console.log(`Auto-refresh started: every ${CONFIG.REFRESH_INTERVAL / 1000} seconds`);
    }

    /**
     * Stop auto-refresh
     */
    stopAutoRefresh() {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
            this.refreshInterval = null;
        }
    }

    /**
     * Show refresh indicator
     */
    showRefreshIndicator() {
        const indicator = document.getElementById('refresh-indicator');
        if (indicator) {
            indicator.classList.remove('hidden');
        }
    }

    /**
     * Hide refresh indicator
     */
    hideRefreshIndicator() {
        const indicator = document.getElementById('refresh-indicator');
        if (indicator) {
            indicator.classList.add('hidden');
        }
    }

    /**
     * Update last refresh timestamp
     */
    updateLastRefreshTime() {
        const element = document.getElementById('last-refresh');
        if (element) {
            const now = new Date();
            element.textContent = now.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
        }
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Logout button
        const logoutBtn = document.querySelector('[data-action="logout"]');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                this.stopAutoRefresh();
                auth.logout();
            });
        }

        // Filter button
        const filterBtn = document.querySelector('[data-action="filter"]');
        if (filterBtn && auth.hasPermission('canFilter')) {
            filterBtn.addEventListener('click', () => this.showFilterModal());
        }

        // Email button
        const emailBtn = document.querySelector('[data-action="email"]');
        if (emailBtn && auth.hasPermission('canEmail')) {
            emailBtn.addEventListener('click', () => Utils.sendEmailWithScreenshot());
        }

        // Dark mode toggle
        const darkModeBtn = document.querySelector('[data-action="dark-mode"]');
        if (darkModeBtn) {
            darkModeBtn.addEventListener('click', () => Utils.toggleDarkMode());
        }

        // Manual refresh button
        const refreshBtn = document.querySelector('[data-action="refresh"]');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                sheetsAPI.clearCache();
                this.loadData();
            });
        }

        // KPI card clicks (navigate to detail pages)
        if (auth.hasPermission('canClickKPI')) {
            this.setupKPICardClicks();
        }
    }

    /**
     * Setup KPI card click handlers
     */
    setupKPICardClicks() {
        const kpiCards = [
            { id: 'commission-updated', page: 'detail-commission-updated.html' },
            { id: 'commission-created', page: 'detail-commission-created.html' },
            { id: 'total-commission', page: 'detail-total-commission.html' },
            { id: 'mails-assigned', page: 'detail-mails-assigned.html' },
            { id: 'properties-created', page: 'detail-properties-created.html' },
            { id: 'faqs-updated', page: 'detail-faqs-updated.html' },
            { id: 'api-enabled', page: 'detail-api-enabled.html' },
            { id: 'video-created', page: 'detail-video-created.html' },
            { id: 'staging-properties', page: 'detail-staging-properties.html' }
        ];

        kpiCards.forEach(card => {
            const element = document.querySelector(`[data-kpi-card="${card.id}"]`);
            if (element) {
                element.style.cursor = 'pointer';
                element.addEventListener('click', () => {
                    window.location.href = card.page;
                });
            }
        });
    }

    /**
     * Show filter modal
     */
    showFilterModal() {
        const modal = document.getElementById('filter-modal');
        if (modal) {
            modal.classList.remove('hidden');
        }
    }

    /**
     * Hide filter modal
     */
    hideFilterModal() {
        const modal = document.getElementById('filter-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    }

    /**
     * Apply date filter
     */
    async applyFilter(startDate, endDate) {
        if (!Utils.validateDateRange(startDate, endDate)) {
            return;
        }

        try {
            Utils.showLoading('Applying filters...');

            // Get filtered data
            const fullData = await sheetsAPI.getMainData();
            const filtered = sheetsAPI.filterByDateRange(fullData, startDate, endDate);

            // Update display
            this.updateKPICards(filtered.totals);

            Utils.hideLoading();
            this.hideFilterModal();
            Utils.showToast(`Filter applied: ${Utils.formatDateRange(startDate, endDate)}`, 'success');
        } catch (error) {
            console.error('Filter error:', error);
            Utils.hideLoading();
            Utils.showToast('Failed to apply filter', 'error');
        }
    }

    /**
     * Clear filters
     */
    async clearFilters() {
        await this.loadData();
        this.hideFilterModal();
        Utils.showToast('Filters cleared', 'info');
    }
}

// Create global dashboard instance
const dashboard = new Dashboard();

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    dashboard.init();
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    dashboard.stopAutoRefresh();
});
