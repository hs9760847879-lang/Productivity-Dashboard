# Live Performance Dashboard

## 🚀 Features
- **Live Data Integration** - Fetches real-time data from Google Sheets
- **Role-Based Access Control** - Admin and Agent roles with different permissions
- **Auto-Refresh** - Dashboard updates every 60 seconds
- **Interactive KPI Cards** - Click to drill down into detailed views
- **Date Filters** - Filter data by date ranges
- **Email Screenshots** - Send dashboard screenshots via email
- **Dark/Light Mode** - Theme toggle support

## 📋 Setup Instructions

### 1. Google Sheets Setup
Make your Google Sheet publicly readable:
1. Open your sheet: https://docs.google.com/spreadsheets/d/15jecJzOZm_TG6w9Le4gLysJzQy9NLAWhEDzgR7sLhME
2. Click "Share" → "Anyone with the link can view"
3. Copy the Sheet ID (already configured)

### 2. Deploy to Vercel

#### Option A: Using Vercel CLI
```bash
npm install -g vercel
cd live-dashboard
vercel
```

#### Option B: Using GitHub
1. Push this code to GitHub
2. Go to vercel.com
3. Click "New Project"
4. Import your GitHub repository
5. Deploy!

### 3. Configure Email Recipients
After deployment, update the email recipients in:
- `/public/js/utils.js` - Look for `EMAIL_RECIPIENTS` array
- Add email addresses where screenshots should be sent

## 🔑 Login Credentials

### Admin Accounts
- **Username:** Himanshu | **Password:** 23-03-1984@Hs
- **Username:** Simran | **Password:** 01-01-2026@Sa

### Agent Account
- **Username:** Agent | **Password:** Agent123

## 📊 Dashboard Pages

### Admin Access (Full)
✅ Commission Team Summary
✅ Individual Performance
✅ All Detail Pages (9 KPI drill-downs)
✅ Filter functionality
✅ Email screenshots

### Agent Access (Limited)
✅ Commission Team Summary (Read-only)
❌ Cannot access Individual Performance
❌ Cannot click KPI cards
❌ Cannot use filters
❌ Cannot send emails

## 🔄 Data Flow
```
Google Sheets → Fetch every 60s → Dashboard Display → Auto Update
```

## 📁 Project Structure
```
live-dashboard/
├── public/
│   ├── index.html              # Login page
│   ├── dashboard.html          # Main dashboard
│   ├── individual.html         # Individual performance
│   ├── detail-*.html           # Detail pages (9 files)
│   ├── css/
│   │   └── styles.css         # Global styles
│   └── js/
│       ├── auth.js            # Authentication logic
│       ├── api.js             # Google Sheets API
│       ├── dashboard.js       # Main dashboard logic
│       └── utils.js           # Utility functions
├── package.json
├── vercel.json
└── README.md
```

## 🌐 Google Sheets API
- Uses public CSV export (no API key needed)
- Rate limit: 500 requests per 100 seconds
- Your usage: ~5 requests per minute (well within limits)

## 🎨 Customization
- Edit colors in Tailwind config (in HTML files)
- Modify refresh interval in `js/dashboard.js`
- Update KPI thresholds in dashboard logic

## 📱 Mobile Responsive
Fully responsive design works on:
- Desktop
- Tablet
- Mobile phones

## 🔒 Security Notes
- Credentials are fetched from Google Sheets (Login Credential tab)
- Session stored in localStorage (cleared on logout)
- No sensitive data stored on server

## 📧 Email Feature
Currently uses placeholder. To enable:
1. Set up an email service (SendGrid, Mailgun, etc.)
2. Create API endpoint in `/api/send-email.js`
3. Update `utils.js` to call your endpoint

## 🐛 Troubleshooting

**Dashboard not loading data?**
- Check Google Sheet is public
- Verify Sheet ID in vercel.json
- Check browser console for errors

**Login not working?**
- Verify credentials in "Login Credential" sheet tab
- Clear browser cache/localStorage

**Auto-refresh not working?**
- Check browser console
- Ensure no network errors

## 📞 Support
For issues, check:
1. Browser console for errors
2. Network tab for failed requests
3. Google Sheet permissions

---

Built with ❤️ for Performance Pro Dashboard
