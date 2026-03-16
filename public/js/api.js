/**
 * Google Sheets API Module
 * Handles all data fetching from Google Sheets via CSV export
 */

class SheetsAPI {
    constructor() {
        this.cache = {
            main: null,
            individual: null,
            login: null,
            timestamp: null
        };
        this.cacheTimeout = 30000; // 30 seconds cache
    }

    /**
     * Parse CSV data to array of objects
     */
    parseCSV(csv) {
        const lines = csv.trim().split('\n');
        const headers = lines[0].split(',').map(h => h.trim());
        const data = [];

        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',');
            const row = {};
            
            headers.forEach((header, index) => {
                row[header] = values[index] ? values[index].trim() : '';
            });
            
            data.push(row);
        }

        return data;
    }

    /**
     * Fetch data from Google Sheets
     */
    async fetchSheet(sheetName) {
        try {
            // Check cache
            const now = Date.now();
            if (this.cache[sheetName] && this.cache.timestamp && 
                (now - this.cache.timestamp) < this.cacheTimeout) {
                return this.cache[sheetName];
            }

            const url = CONFIG.URLS[sheetName.toUpperCase()];
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`Failed to fetch ${sheetName}: ${response.status}`);
            }

            const csv = await response.text();
            const data = this.parseCSV(csv);

            // Update cache
            this.cache[sheetName] = data;
            this.cache.timestamp = now;

            return data;
        } catch (error) {
            console.error(`Error fetching ${sheetName}:`, error);
            throw error;
        }
    }

    /**
     * Get main dashboard data
     */
    async getMainData() {
        const data = await this.fetchSheet('main');
        
        // Process main sheet data
        const processed = {
            dates: [],
            metrics: {
                commissionUpdated: [],
                commissionCreated: [],
                mailsAssigned: [],
                propertiesCreated: [],
                faqsUpdated: [],
                apiEnabled: [],
                videoCreated: [],
                stagingProperties: []
            },
            totals: {
                commissionUpdated: 0,
                commissionCreated: 0,
                totalCommission: 0,
                mailsAssigned: 0,
                propertiesCreated: 0,
                faqsUpdated: 0,
                apiEnabled: 0,
                videoCreated: 0,
                stagingProperties: 0
            }
        };

        data.forEach(row => {
            if (row.Date && row.Date !== '0') {
                processed.dates.push(row.Date);
                
                const cu = parseInt(row['Total commission updated'] || 0);
                const cc = parseInt(row['Total Commission Created'] || 0);
                
                processed.metrics.commissionUpdated.push(cu);
                processed.metrics.commissionCreated.push(cc);
                processed.metrics.mailsAssigned.push(parseInt(row['Number of Mails assigned'] || 0));
                processed.metrics.propertiesCreated.push(parseInt(row['Number of Properties Created'] || 0));
                processed.metrics.faqsUpdated.push(parseInt(row['Number of FAQs Updated'] || 0));
                processed.metrics.apiEnabled.push(parseInt(row['Total Properties Where API is enabled'] || 0));
                processed.metrics.videoCreated.push(parseInt(row['Video Created'] || 0));
                processed.metrics.stagingProperties.push(parseInt(row['Stagging Property Creation'] || 0));
                
                processed.totals.commissionUpdated += cu;
                processed.totals.commissionCreated += cc;
                processed.totals.mailsAssigned += parseInt(row['Number of Mails assigned'] || 0);
                processed.totals.propertiesCreated += parseInt(row['Number of Properties Created'] || 0);
                processed.totals.faqsUpdated += parseInt(row['Number of FAQs Updated'] || 0);
                processed.totals.apiEnabled += parseInt(row['Total Properties Where API is enabled'] || 0);
                processed.totals.videoCreated += parseInt(row['Video Created'] || 0);
                processed.totals.stagingProperties += parseInt(row['Stagging Property Creation'] || 0);
            }
        });

        processed.totals.totalCommission = 
            processed.totals.commissionUpdated + processed.totals.commissionCreated;

        return processed;
    }

    /**
     * Get individual performance data
     */
    async getIndividualData() {
        const data = await this.fetchSheet('individual');
        
        // Team members
        const members = [
            'Himanshu Sharma',
            'Sanket Bhasme',
            'Gaurav Padale',
            'Ashwini Sathe',
            'Md Shams Tabrej Ansari'
        ];

        const processed = {
            dates: [],
            members: {},
            totals: {}
        };

        // Initialize member data
        members.forEach(member => {
            processed.members[member] = {
                commissionUpdated: [],
                commissionCreated: [],
                propertiesCreated: [],
                totals: {
                    commissionUpdated: 0,
                    commissionCreated: 0,
                    propertiesCreated: 0
                }
            };
        });

        // Process data rows
        data.forEach(row => {
            if (row.Date && row.Date !== '' && row.Date !== 'Date') {
                processed.dates.push(row.Date);
                
                members.forEach((member, index) => {
                    // Commission Updated (columns B-F)
                    const cuKey = `Total Commission Updated_${index + 1}`;
                    const cu = parseInt(row[cuKey] || row[member] || 0);
                    processed.members[member].commissionUpdated.push(cu);
                    processed.members[member].totals.commissionUpdated += cu;
                    
                    // Commission Created (columns I-M)
                    const ccKey = `Total Commission Created_${index + 1}`;
                    const cc = parseInt(row[ccKey] || 0);
                    processed.members[member].commissionCreated.push(cc);
                    processed.members[member].totals.commissionCreated += cc;
                    
                    // Properties Created (columns O-S)
                    const pcKey = `Total Properties Created_${index + 1}`;
                    const pc = parseInt(row[pcKey] || 0);
                    processed.members[member].propertiesCreated.push(pc);
                    processed.members[member].totals.propertiesCreated += pc;
                });
            }
        });

        return processed;
    }

    /**
     * Validate login credentials
     */
    async validateLogin(username, password, role) {
        try {
            // Fetch raw CSV data
            const url = CONFIG.URLS.LOGIN;
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`Failed to fetch login data: ${response.status}`);
            }

            const csv = await response.text();
            
            // Parse CSV manually (don't use parseCSV for login sheet)
            const lines = csv.trim().split('\n');
            const rows = lines.map(line => {
                // Split by comma and trim each cell
                return line.split(',').map(cell => cell.trim());
            });

            console.log('Login sheet rows:', rows);
            
            // Check credentials based on role
            if (role === 'admin') {
                // Admin usernames are in row 0 (index 0), columns B (index 1) and C (index 2)
                // Admin passwords are in row 1 (index 1), columns B (index 1) and C (index 2)
                
                if (rows.length < 2) {
                    throw new Error('Login sheet format incorrect');
                }

                const adminUsernames = [
                    rows[0][1], // Row 1, Column B (Himanshu)
                    rows[0][2]  // Row 1, Column C (Simran)
                ];
                
                const adminPasswords = [
                    rows[1][1], // Row 2, Column B
                    rows[1][2]  // Row 2, Column C
                ];

                console.log('Admin usernames:', adminUsernames);
                console.log('Checking username:', username);
                
                const adminIndex = adminUsernames.findIndex(u => u === username);
                
                if (adminIndex !== -1) {
                    console.log('Username found at index:', adminIndex);
                    console.log('Expected password:', adminPasswords[adminIndex]);
                    console.log('Provided password:', password);
                    
                    if (adminPasswords[adminIndex] === password) {
                        return {
                            valid: true,
                            role: 'admin',
                            username: username
                        };
                    }
                }
            } else if (role === 'agent') {
                // Agent username is in row 3 (index 3), column B (index 1)
                // Agent password is in row 4 (index 4), column B (index 1)
                
                if (rows.length < 5) {
                    throw new Error('Login sheet format incorrect');
                }

                const agentUsername = rows[3][1]; // Row 4, Column B
                const agentPassword = rows[4][1]; // Row 5, Column B

                console.log('Agent username:', agentUsername);
                console.log('Agent password:', agentPassword);
                console.log('Provided username:', username);
                console.log('Provided password:', password);
                
                if (agentUsername === username && agentPassword === password) {
                    return {
                        valid: true,
                        role: 'agent',
                        username: username
                    };
                }
            }

            return { valid: false, error: 'Invalid credentials' };
        } catch (error) {
            console.error('Login validation error:', error);
            return { valid: false, error: 'Login service unavailable' };
        }
    }

    /**
     * Filter data by date range
     */
    filterByDateRange(data, startDate, endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        
        const filtered = {
            dates: [],
            metrics: {},
            totals: {}
        };

        // Copy structure
        Object.keys(data.metrics || {}).forEach(key => {
            filtered.metrics[key] = [];
        });

        Object.keys(data.totals || {}).forEach(key => {
            filtered.totals[key] = 0;
        });

        // Filter data
        data.dates.forEach((date, index) => {
            const current = new Date(date);
            if (current >= start && current <= end) {
                filtered.dates.push(date);
                
                Object.keys(data.metrics).forEach(key => {
                    const value = data.metrics[key][index];
                    filtered.metrics[key].push(value);
                    filtered.totals[key] = (filtered.totals[key] || 0) + value;
                });
            }
        });

        if (filtered.totals.commissionUpdated !== undefined && 
            filtered.totals.commissionCreated !== undefined) {
            filtered.totals.totalCommission = 
                filtered.totals.commissionUpdated + filtered.totals.commissionCreated;
        }

        return filtered;
    }

    /**
     * Clear cache (force refresh)
     */
    clearCache() {
        this.cache = {
            main: null,
            individual: null,
            login: null,
            timestamp: null
        };
    }
}

// Create global instance
const sheetsAPI = new SheetsAPI();
