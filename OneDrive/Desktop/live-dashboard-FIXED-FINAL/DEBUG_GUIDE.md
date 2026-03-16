# 🐛 DEBUGGING GUIDE - How to Fix Issues

## 🔍 How to Check What's Wrong

### Step 1: Open Browser Console
1. Press **F12** (or Right-click → Inspect)
2. Click **Console** tab
3. Look for RED error messages

### Step 2: Common Errors & Fixes

#### Error: "sheetsAPI is not defined"
**Cause:** Scripts loading in wrong order
**Fix:** Make sure scripts are in this order in HTML:
```html
<script src="/js/config.js"></script>
<script src="/js/api.js"></script>      ← Must be before detail.js
<script src="/js/auth.js"></script>
<script src="/js/utils.js"></script>
<script src="/js/detail.js"></script>   ← Loads last
```

#### Error: "Cannot read property 'dates' of null"
**Cause:** Google Sheet not public or wrong URL
**Fix:**
1. Make sure Google Sheet is public
2. Check URLs in `config.js`:
   ```javascript
   SHEETS: {
       MAIN: 'https://docs.google.com/spreadsheets/d/...',
       // Make sure these end with /export?format=csv&gid=...
   }
   ```

#### Error: "Utils.formatNumber is not a function"
**Cause:** utils.js not loaded
**Fix:** Check if `<script src="/js/utils.js"></script>` exists in HTML

#### Error: "auth.requireAuth is not a function"
**Cause:** auth.js not loaded
**Fix:** Check if `<script src="/js/auth.js"></script>` exists in HTML

---

## 🔧 Fixing "No Data" Issues

### Individual Performance Shows Zeros
**Check:**
1. Open browser console (F12)
2. Look for errors about Individual Performance sheet
3. Verify Individual Performance sheet GID in config.js

**Fix:**
```javascript
// In config.js, verify:
INDIVIDUAL: 'https://docs.google.com/spreadsheets/d/15jecJzOZm_TG6w9Le4gLysJzQy9NLAWhEDzgR7sLhME/export?format=csv&gid=1043869863'
```

### Bar Graph Not Showing
**Check Console For:**
- "Weekly data: []" → No data loaded
- "Chart container not found" → HTML element missing

**Fix:**
1. Verify data is loading: Console should show "Data loaded: {dates: [...], metrics: {...}}"
2. If dates array is empty, check Google Sheet has data
3. If chart-container missing, verify HTML has `<div id="chart-container"></div>`

---

## 🔘 Fixing Button Issues

### Back Button Not Working
**Check:**
1. Console error when clicking back button
2. Verify button has ID: `<button id="back-to-dashboard">`

**Current Fix Applied:**
- Event listener now added in `setupEventListeners()`
- Console logs "Back button clicked" when working

### Filter Button Not Working
**Check:**
1. Console shows "Apply filter button clicked"
2. Date inputs have values
3. No validation errors

**Current Fix Applied:**
- Filter validates date range
- Shows toast if dates missing
- Logs all filter steps in console

### Dark Mode Button Not Working
**Check:**
1. Console shows "Dark mode button clicked"
2. `Utils.toggleDarkMode()` exists
3. HTML has `class="light"` or `class="dark"`

**Current Fix Applied:**
- Event listener on `[data-action="dark-mode"]`
- Calls `Utils.toggleDarkMode()`
- Console logs toggle action

---

## 📊 Fixing Data Loading Issues

### No Data on Any Card
**Step-by-Step Debug:**

1. **Open Console** (F12)
2. **Reload Page**
3. **Look for these messages:**
   ```
   ✅ "DetailPage initialized for: commissionUpdated"
   ✅ "DetailPage.init() called"
   ✅ "Permission check passed"
   ✅ "Event listeners setup complete"
   ✅ "Starting data load..."
   ✅ "Calling sheetsAPI.getMainData()..."
   ✅ "Data loaded: {dates: Array(30), metrics: {...}}"
   ✅ "Updating displays..."
   ✅ "Chart rendered with 5 bars"
   ✅ "Data load complete"
   ```

4. **If you see:**
   - ❌ "Failed to load detail data" → Check Google Sheet URL
   - ❌ "Authentication failed" → Clear localStorage, login again
   - ❌ "sheetsAPI is not defined" → Check script load order
   - ❌ CORS error → Make sure sheet is public

---

## 🌐 Google Sheets Issues

### CORS Error / Can't Load Data
**Cause:** Sheet not public OR wrong URL format

**Fix:**
1. **Make Sheet Public:**
   - Open sheet
   - Share → Anyone with link → Viewer
   - Copy link

2. **Correct URL Format:**
   ```
   WRONG:
   https://docs.google.com/spreadsheets/d/SHEET_ID/edit#gid=0
   
   RIGHT:
   https://docs.google.com/spreadsheets/d/SHEET_ID/export?format=csv&gid=0
   ```

3. **Get GID (Sheet Tab ID):**
   - Look at URL when viewing sheet tab
   - Example: `#gid=1043869863` → GID is `1043869863`

---

## 🎨 Dark Mode Color Issues

### Colors Too Dark / Can't Read Text
**Fix Applied:**
- Summary cards: `dark:bg-slate-800/60` (lighter)
- Table headers: `dark:bg-slate-700/50` (lighter)
- Bar graphs: Orange in dark mode
- Text: Better contrast (slate-100/300)

**To Customize Further:**
Edit detail HTML files, search for `dark:bg-` and adjust:
- `/40` = 40% opacity (darker)
- `/60` = 60% opacity (medium)
- `/80` = 80% opacity (lighter)

---

## 📝 Common User Mistakes

### "I clicked Apply Filter but nothing happened"
**Cause:** Both dates must be selected
**Solution:** Select BOTH From Date AND To Date, then click Apply

### "Table not showing even though I filtered"
**Cause:** Date range ≤ 7 days
**Solution:** Table only shows when range > 7 days. This is by design.

### "Bar graph shows 'No data available'"
**Causes:**
1. Date filter excluded all data
2. Google Sheet has no data for metric
3. Metric name mismatch

**Solution:**
1. Click "Clear" to reset filters
2. Check Google Sheet has data
3. Check console for metric name

---

## 🚀 Complete Reset Procedure

If everything is broken:

```bash
# 1. Clear browser data
- Open DevTools (F12)
- Application tab → Storage → Clear site data

# 2. Hard refresh
- Windows: Ctrl + Shift + R
- Mac: Cmd + Shift + R

# 3. Check script order in HTML
All detail pages should have scripts in this EXACT order:
<script src="/js/config.js"></script>
<script src="/js/api.js"></script>
<script src="/js/auth.js"></script>
<script src="/js/utils.js"></script>
<script src="/js/detail.js"></script>

# 4. Login again
- Go to /index.html
- Login with admin credentials
- Try detail page again

# 5. Check console
- Should see all "✅" messages above
- No red errors
```

---

## 🔍 Enabled Console Logging

The new `detail.js` has extensive console logging:

**What You'll See:**
```javascript
DetailPage initialized for: commissionUpdated
DetailPage.init() called
Permission check passed
Event listeners setup complete
Apply filter listener added
Clear filter listener added
Back button listener added
Starting data load...
Calling sheetsAPI.getMainData()...
Data loaded: {dates: Array(30), ...}
Updating displays...
Weekly data: [{label: "Mar 1-7", total: 45}, ...]
Chart rendered with 5 bars
Table hidden (range <= 7 days)  // or "Table shown (range > 7 days)"
Summary - Total: 245 Avg: 8 Max: 15
Data load complete
```

**When You Click Buttons:**
```javascript
Back button clicked                    // Navigation should work
Apply filter button clicked            // Filter should work
Filter dates: 2026-03-01 2026-03-15   // Shows selected dates
Filtering data...
Filtered data: {dates: Array(14), ...}
Chart rendered with 2 bars
Dark mode button clicked               // Dark mode should toggle
```

---

## 📞 Still Broken? Report These:

1. **Browser:** Chrome / Firefox / Safari / Edge?
2. **Console Errors:** Copy full error message
3. **What You Clicked:** Which button / page
4. **What Happened:** Screenshot or description
5. **Console Logs:** Copy the console output

---

## ✅ Verification Checklist

After deployment, verify:

- [ ] Open detail page → Console shows "Data loaded"
- [ ] See bar graph with colored bars
- [ ] Click Back → Returns to dashboard
- [ ] Click Dark Mode → Colors change
- [ ] Select dates → Click Apply → Graph updates
- [ ] Click Clear → Shows all data again
- [ ] Long date range (>7 days) → Table appears
- [ ] Short date range (≤7 days) → Table hidden

---

**All buttons should now work! Check console (F12) to see what's happening.** 🔧
