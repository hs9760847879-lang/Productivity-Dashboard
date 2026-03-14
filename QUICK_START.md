# 🚀 Quick Start - Deploy in 5 Minutes

## Step 1: Make Google Sheet Public (2 minutes)

1. Open your sheet: https://docs.google.com/spreadsheets/d/15jecJzOZm_TG6w9Le4gLysJzQy9NLAWhEDzgR7sLhME
2. Click **Share** button (top right)
3. Under "General access", click **Restricted** 
4. Change to **Anyone with the link**
5. Make sure role is set to **Viewer**
6. Click **Done**

✅ Your sheet is now publicly readable (but not editable)

## Step 2: Test Locally (Optional, 1 minute)

```bash
cd live-dashboard
python3 -m http.server 8000
```

Open: http://localhost:8000

Login with:
- **Admin:** Himanshu / 23-03-1984@Hs
- **Agent:** Agent / Agent123

## Step 3: Deploy to Vercel (2 minutes)

### First Time Setup:
```bash
npm install -g vercel
cd live-dashboard
vercel
```

### Follow Prompts:
```
? Set up and deploy? Y
? Which scope? (choose your account)
? Link to existing project? N
? What's your project's name? performance-dashboard
? In which directory is your code located? ./
```

**That's it!** Vercel will give you a live URL.

## Step 4: Test Your Live Dashboard

Visit your Vercel URL (something like `https://performance-dashboard.vercel.app`)

### Test Checklist:
- [ ] Login page loads
- [ ] Login with Admin works
- [ ] Dashboard shows data from Google Sheet
- [ ] "Last updated" timestamp changes
- [ ] Numbers are not zero (if you have data)
- [ ] Logout works
- [ ] Login with Agent works  
- [ ] Agent cannot see Individual Performance tab
- [ ] Agent cannot click KPI cards
- [ ] Agent cannot see Filter/Email buttons

## 🎉 You're Live!

Share your dashboard URL with your team:
```
https://your-project.vercel.app
```

## 🔄 Update Your Dashboard

Anytime you make changes:

```bash
cd live-dashboard
vercel --prod
```

## 📊 Update Data

Just update your Google Sheet - the dashboard refreshes every 60 seconds automatically!

## 🐛 Troubleshooting

### "No data loading"
- Check Google Sheet is public
- Open browser DevTools (F12) → Console tab
- Look for error messages

### "Login not working"
- Verify credentials in "Login Credential" sheet tab
- Try clearing browser localStorage
- Check username/password match exactly

### "Page not found"
- Make sure you're accessing `/` or `/dashboard.html`
- Check Vercel deployment succeeded

## 📧 Need Help?

Check the full README.md or COMPLETION_STATUS.md files for detailed info.

## 🎨 Customize Later

- Change colors in HTML files (search for `#ec5b13`)
- Add your company logo
- Modify refresh interval in `config.js`
- Set up email service for screenshots

---

**Next:** Enjoy your live dashboard! 🎊
