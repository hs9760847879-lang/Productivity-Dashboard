/**
 * Authentication Module
 * Handles login, logout, and session management
 */

class Auth {
    constructor() {
        this.SESSION_KEY = 'dashboard_session';
        this.session = this.getSession();
    }

    /**
     * Login user with credentials
     */
    async login(username, password, role) {
        try {
            // Validate with Google Sheets
            const result = await sheetsAPI.validateLogin(username, password, role);
            
            if (result.valid) {
                // Create session
                const session = {
                    username: result.username,
                    role: result.role,
                    loginTime: new Date().toISOString(),
                    permissions: CONFIG.ROLES[result.role.toUpperCase()]
                };

                // Store session
                localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
                this.session = session;

                return { success: true, session };
            } else {
                return { success: false, error: result.error };
            }
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, error: 'Login failed. Please try again.' };
        }
    }

    /**
     * Logout user
     */
    logout() {
        localStorage.removeItem(this.SESSION_KEY);
        this.session = null;
        window.location.href = '/index.html';
    }

    /**
     * Get current session
     */
    getSession() {
        const sessionData = localStorage.getItem(this.SESSION_KEY);
        if (sessionData) {
            try {
                return JSON.parse(sessionData);
            } catch (error) {
                console.error('Invalid session data:', error);
                localStorage.removeItem(this.SESSION_KEY);
                return null;
            }
        }
        return null;
    }

    /**
     * Check if user is authenticated
     */
    isAuthenticated() {
        return this.session !== null;
    }

    /**
     * Check if user has permission
     */
    hasPermission(permission) {
        if (!this.session || !this.session.permissions) {
            return false;
        }
        return this.session.permissions[permission] === true;
    }

    /**
     * Get user role
     */
    getRole() {
        return this.session ? this.session.role : null;
    }

    /**
     * Get username
     */
    getUsername() {
        return this.session ? this.session.username : null;
    }

    /**
     * Redirect if not authenticated
     */
    requireAuth() {
        if (!this.isAuthenticated()) {
            window.location.href = '/index.html';
            return false;
        }
        return true;
    }

    /**
     * Redirect if doesn't have permission
     */
    requirePermission(permission) {
        if (!this.requireAuth()) {
            return false;
        }

        if (!this.hasPermission(permission)) {
            // Redirect to main dashboard
            window.location.href = '/dashboard.html';
            return false;
        }

        return true;
    }

    /**
     * Apply role-based UI restrictions
     */
    applyUIRestrictions() {
        if (!this.session) return;

        const role = this.getRole();
        const permissions = this.session.permissions;

        // Hide Individual Performance tab for agents
        if (!permissions.canViewIndividual) {
            const individualTab = document.querySelector('[data-tab="individual"]');
            if (individualTab) {
                individualTab.style.display = 'none';
            }
        }

        // Disable KPI card clicks for agents
        if (!permissions.canClickKPI) {
            const kpiCards = document.querySelectorAll('.kpi-card');
            kpiCards.forEach(card => {
                card.style.cursor = 'default';
                card.classList.add('pointer-events-none');
                card.setAttribute('title', 'Access restricted for agents');
            });
        }

        // Hide filter button for agents
        if (!permissions.canFilter) {
            const filterBtn = document.querySelector('[data-action="filter"]');
            if (filterBtn) {
                filterBtn.style.display = 'none';
            }
        }

        // Hide email button for agents
        if (!permissions.canEmail) {
            const emailBtn = document.querySelector('[data-action="email"]');
            if (emailBtn) {
                emailBtn.style.display = 'none';
            }
        }

        // Hide notifications and settings for agents
        if (role === 'agent') {
            const notificationBtn = document.querySelector('[data-action="notifications"]');
            const settingsBtn = document.querySelector('[data-action="settings"]');
            
            if (notificationBtn) notificationBtn.style.display = 'none';
            if (settingsBtn) settingsBtn.style.display = 'none';
        }
    }

    /**
     * Update user display in header
     */
    updateUserDisplay() {
        if (!this.session) return;

        const usernameDisplay = document.querySelector('[data-user="username"]');
        const roleDisplay = document.querySelector('[data-user="role"]');

        if (usernameDisplay) {
            usernameDisplay.textContent = this.session.username;
        }

        if (roleDisplay) {
            roleDisplay.textContent = this.session.role.charAt(0).toUpperCase() + 
                                     this.session.role.slice(1);
        }
    }
}

// Create global auth instance
const auth = new Auth();

// Auto-redirect on protected pages
if (window.location.pathname !== '/index.html' && 
    window.location.pathname !== '/' && 
    !window.location.pathname.includes('index')) {
    auth.requireAuth();
}
