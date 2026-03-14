// Google Sheets Configuration
const CONFIG = {
    // Google Sheet ID
    SHEET_ID: '15jecJzOZm_TG6w9Le4gLysJzQy9NLAWhEDzgR7sLhME',
    
    // Sheet Tab GIDs (from URLs)
    SHEETS: {
        MAIN: '0',                    // Main sheet - gid=0
        INDIVIDUAL: '1043869863',     // Individual Performance
        LOGIN: '3990539',             // Login Credential
    },
    
    // CSV Export URLs (public access)
    URLS: {
        MAIN: 'https://docs.google.com/spreadsheets/d/15jecJzOZm_TG6w9Le4gLysJzQy9NLAWhEDzgR7sLhME/export?format=csv&gid=0',
        INDIVIDUAL: 'https://docs.google.com/spreadsheets/d/15jecJzOZm_TG6w9Le4gLysJzQy9NLAWhEDzgR7sLhME/export?format=csv&gid=1043869863',
        LOGIN: 'https://docs.google.com/spreadsheets/d/15jecJzOZm_TG6w9Le4gLysJzQy9NLAWhEDzgR7sLhME/export?format=csv&gid=3990539',
    },
    
    // Auto-refresh interval (milliseconds)
    REFRESH_INTERVAL: 60000, // 60 seconds
    
    // Email recipients for screenshots (TO BE UPDATED)
    EMAIL_RECIPIENTS: [
        // 'admin@example.com',
        // 'manager@example.com'
    ],
    
    // Role permissions
    ROLES: {
        ADMIN: {
            name: 'admin',
            canViewIndividual: true,
            canClickKPI: true,
            canFilter: true,
            canEmail: true,
            canAccessAllPages: true
        },
        AGENT: {
            name: 'agent',
            canViewIndividual: false,
            canClickKPI: false,
            canFilter: false,
            canEmail: false,
            canAccessAllPages: false
        }
    }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}
