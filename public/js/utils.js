/**
 * Utility Functions
 * Helper functions for the dashboard
 */

const Utils = {
    /**
     * Format number with commas
     */
    formatNumber(num) {
        if (num === null || num === undefined || isNaN(num)) return '0';
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    },

    /**
     * Format date to readable string
     */
    formatDate(dateString) {
        const date = new Date(dateString);
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return date.toLocaleDateString('en-US', options);
    },

    /**
     * Calculate percentage for progress bar
     */
    calculatePercentage(value, max) {
        if (!max || max === 0) return 0;
        return Math.min(Math.round((value / max) * 100), 100);
    },

    /**
     * Get today's date in YYYY-MM-DD format
     */
    getTodayDate() {
        const today = new Date();
        return today.toISOString().split('T')[0];
    },

    /**
     * Get date N days ago in YYYY-MM-DD format
     */
    getDaysAgo(days) {
        const date = new Date();
        date.setDate(date.getDate() - days);
        return date.toISOString().split('T')[0];
    },

    /**
     * Debounce function
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * Show loading spinner
     */
    showLoading(message = 'Loading...') {
        const existing = document.getElementById('loading-overlay');
        if (existing) return;

        const overlay = document.createElement('div');
        overlay.id = 'loading-overlay';
        overlay.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
        overlay.innerHTML = `
            <div class="bg-white dark:bg-slate-800 rounded-xl p-8 flex flex-col items-center gap-4">
                <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                <p class="text-slate-700 dark:text-slate-300 font-medium">${message}</p>
            </div>
        `;
        document.body.appendChild(overlay);
    },

    /**
     * Hide loading spinner
     */
    hideLoading() {
        const overlay = document.getElementById('loading-overlay');
        if (overlay) {
            overlay.remove();
        }
    },

    /**
     * Show notification toast
     */
    showToast(message, type = 'info') {
        const colors = {
            success: 'bg-green-500',
            error: 'bg-red-500',
            warning: 'bg-yellow-500',
            info: 'bg-blue-500'
        };

        const toast = document.createElement('div');
        toast.className = `fixed top-4 right-4 ${colors[type]} text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in`;
        toast.textContent = message;
        
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('animate-fade-out');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    },

    /**
     * Capture screenshot of dashboard
     */
    async captureScreenshot() {
        try {
            // Check if html2canvas is loaded
            if (typeof html2canvas === 'undefined') {
                // Load html2canvas from CDN
                await this.loadScript('https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js');
            }

            this.showLoading('Capturing screenshot...');

            // Get the main content area
            const element = document.querySelector('main') || document.body;

            // Capture screenshot
            const canvas = await html2canvas(element, {
                backgroundColor: '#ffffff',
                scale: 2,
                logging: false,
                useCORS: true
            });

            this.hideLoading();

            // Convert to blob
            return new Promise((resolve) => {
                canvas.toBlob((blob) => {
                    resolve(blob);
                }, 'image/png');
            });

        } catch (error) {
            console.error('Screenshot capture error:', error);
            this.hideLoading();
            throw error;
        }
    },

    /**
     * Load external script
     */
    loadScript(src) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    },

    /**
     * Send email with screenshot
     * NOTE: This is a placeholder. You need to implement actual email sending.
     * Options:
     * 1. Use SendGrid, Mailgun, or similar email service
     * 2. Create a serverless function in /api/send-email.js
     * 3. Call that function from here
     */
    async sendEmailWithScreenshot() {
        try {
            // Check permission
            if (!auth.hasPermission('canEmail')) {
                this.showToast('You do not have permission to send emails', 'error');
                return;
            }

            // Check if email recipients are configured
            if (!CONFIG.EMAIL_RECIPIENTS || CONFIG.EMAIL_RECIPIENTS.length === 0) {
                this.showToast('Email recipients not configured. Please update config.js', 'warning');
                return;
            }

            this.showLoading('Preparing email...');

            // Capture screenshot
            const screenshot = await this.captureScreenshot();

            this.showLoading('Sending email...');

            // PLACEHOLDER: Actual email sending implementation needed
            // You should create an API endpoint and call it here
            
            // Example implementation with fetch:
            /*
            const formData = new FormData();
            formData.append('screenshot', screenshot, 'dashboard-screenshot.png');
            formData.append('recipients', JSON.stringify(CONFIG.EMAIL_RECIPIENTS));
            formData.append('subject', 'Performance Dashboard Screenshot');
            formData.append('username', auth.getUsername());
            formData.append('date', new Date().toISOString());

            const response = await fetch('/api/send-email', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                throw new Error('Email sending failed');
            }
            */

            // Simulated delay for demo
            await new Promise(resolve => setTimeout(resolve, 1500));

            this.hideLoading();

            // For now, download the screenshot instead
            const url = URL.createObjectURL(screenshot);
            const link = document.createElement('a');
            link.href = url;
            link.download = `dashboard-screenshot-${Date.now()}.png`;
            link.click();
            URL.revokeObjectURL(url);

            this.showToast('Screenshot downloaded! Email feature needs configuration.', 'info');

            // TODO: Replace above code with actual email API call
            // this.showToast('Email sent successfully!', 'success');

        } catch (error) {
            console.error('Email sending error:', error);
            this.hideLoading();
            this.showToast('Failed to send email. Please try again.', 'error');
        }
    },

    /**
     * Download data as CSV
     */
    downloadCSV(data, filename) {
        const csv = this.convertToCSV(data);
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        
        URL.revokeObjectURL(url);
    },

    /**
     * Convert data to CSV format
     */
    convertToCSV(data) {
        if (!data || data.length === 0) return '';

        const headers = Object.keys(data[0]);
        const rows = data.map(row => 
            headers.map(header => {
                const value = row[header];
                return typeof value === 'string' && value.includes(',') 
                    ? `"${value}"` 
                    : value;
            }).join(',')
        );

        return [headers.join(','), ...rows].join('\n');
    },

    /**
     * Copy text to clipboard
     */
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            this.showToast('Copied to clipboard!', 'success');
        } catch (error) {
            console.error('Copy to clipboard error:', error);
            this.showToast('Failed to copy to clipboard', 'error');
        }
    },

    /**
     * Dark mode toggle
     */
    toggleDarkMode() {
        const html = document.documentElement;
        const isDark = html.classList.contains('dark');
        
        if (isDark) {
            html.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        } else {
            html.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        }
    },

    /**
     * Initialize dark mode from saved preference
     */
    initDarkMode() {
        const theme = localStorage.getItem('theme');
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        }
    },

    /**
     * Format date range for display
     */
    formatDateRange(startDate, endDate) {
        const start = this.formatDate(startDate);
        const end = this.formatDate(endDate);
        return `${start} - ${end}`;
    },

    /**
     * Validate date range
     */
    validateDateRange(startDate, endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        
        if (start > end) {
            this.showToast('Start date must be before end date', 'error');
            return false;
        }
        
        return true;
    },

    /**
     * Generate random color for charts
     */
    generateColor(index) {
        const colors = [
            '#ec5b13', // Primary
            '#f59e0b', // Amber
            '#10b981', // Green
            '#3b82f6', // Blue
            '#8b5cf6', // Purple
            '#ef4444', // Red
            '#06b6d4', // Cyan
            '#f97316', // Orange
        ];
        return colors[index % colors.length];
    }
};

// Initialize dark mode on load
document.addEventListener('DOMContentLoaded', () => {
    Utils.initDarkMode();
});
