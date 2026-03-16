# 📧 Email Screenshot Feature - Complete Guide

## 🎯 Current Status: **DOWNLOAD ONLY** (No Email Sent)

### What Happens Now When You Click "Email Screenshot":
1. ✅ Screenshot captured using html2canvas library
2. ✅ Image generated as PNG
3. ✅ **Downloaded to your computer**
4. ❌ **NO email sent** (placeholder feature)

---

## 📨 To Actually Send Emails - 3 Options

### Option 1: SendGrid (Recommended - Free Tier Available)

#### Setup Steps:
1. **Create Account**
   - Go to https://sendgrid.com
   - Sign up (Free: 100 emails/day forever)
   - Verify your email

2. **Get API Key**
   - Dashboard → Settings → API Keys
   - Create API Key
   - Copy the key (starts with `SG.`)

3. **Add to Vercel**
   ```bash
   vercel env add SENDGRID_API_KEY
   # Paste your API key
   ```

4. **Create `/api/send-email.js`**
   ```javascript
   const sgMail = require('@sendgrid/mail');
   sgMail.setApiKey(process.env.SENDGRID_API_KEY);

   export default async function handler(req, res) {
       if (req.method !== 'POST') {
           return res.status(405).json({ error: 'Method not allowed' });
       }

       const { image, subject, recipients } = req.body;

       const msg = {
           to: recipients,
           from: 'your-verified-email@example.com', // Must be verified in SendGrid
           subject: subject || 'Dashboard Screenshot',
           text: 'Please find attached dashboard screenshot.',
           attachments: [
               {
                   content: image.split(',')[1], // Remove data:image/png;base64,
                   filename: 'dashboard-screenshot.png',
                   type: 'image/png',
                   disposition: 'attachment'
               }
           ]
       };

       try {
           await sgMail.send(msg);
           res.status(200).json({ success: true });
       } catch (error) {
           console.error('SendGrid error:', error);
           res.status(500).json({ error: 'Failed to send email' });
       }
   }
   ```

5. **Install SendGrid**
   ```bash
   npm install @sendgrid/mail
   ```

6. **Update `config.js`**
   ```javascript
   EMAIL_RECIPIENTS: [
       'himanshu@example.com',
       'simran@example.com',
       'manager@example.com'
   ],
   EMAIL_ENABLED: true
   ```

7. **Uncomment Email Code in `utils.js`**
   - Find the `emailScreenshot` function
   - Uncomment the API call section
   - Comment out the download-only section

**Cost:** Free (100 emails/day), $15/month for 40k emails

---

### Option 2: Mailgun

#### Setup Steps:
1. **Create Account**
   - Go to https://mailgun.com
   - Sign up (Free: 5,000 emails/month for 3 months)

2. **Get API Credentials**
   - Dashboard → API Keys
   - Copy Private API Key
   - Copy Domain (e.g., `sandbox123.mailgun.org`)

3. **Add to Vercel**
   ```bash
   vercel env add MAILGUN_API_KEY
   vercel env add MAILGUN_DOMAIN
   ```

4. **Create `/api/send-email.js`**
   ```javascript
   const formData = require('form-data');
   const Mailgun = require('mailgun.js');
   const mailgun = new Mailgun(formData);
   const mg = mailgun.client({
       username: 'api',
       key: process.env.MAILGUN_API_KEY
   });

   export default async function handler(req, res) {
       if (req.method !== 'POST') {
           return res.status(405).json({ error: 'Method not allowed' });
       }

       const { image, subject, recipients } = req.body;

       const imageBuffer = Buffer.from(image.split(',')[1], 'base64');

       try {
           await mg.messages.create(process.env.MAILGUN_DOMAIN, {
               from: 'Dashboard <noreply@yourdomain.com>',
               to: recipients,
               subject: subject || 'Dashboard Screenshot',
               text: 'Please find attached dashboard screenshot.',
               attachment: {
                   data: imageBuffer,
                   filename: 'dashboard-screenshot.png'
               }
           });
           
           res.status(200).json({ success: true });
       } catch (error) {
           console.error('Mailgun error:', error);
           res.status(500).json({ error: 'Failed to send email' });
       }
   }
   ```

5. **Install Mailgun**
   ```bash
   npm install mailgun.js form-data
   ```

**Cost:** Free trial, then $35/month for 50k emails

---

### Option 3: AWS SES (Cheapest for High Volume)

#### Setup Steps:
1. **AWS Account** (Requires credit card, but very cheap)
2. **Verify Email/Domain** in SES Console
3. **Get Access Keys** (IAM User with SES permissions)
4. **Install AWS SDK**
   ```bash
   npm install @aws-sdk/client-ses
   ```

**Cost:** $0.10 per 1,000 emails (cheapest!)

---

## 🔧 Code Changes Needed (After Choosing Email Service)

### 1. Update `utils.js`

Find the `emailScreenshot` function and change from:

```javascript
// Current (Download Only)
Utils.downloadImage(canvas.toDataURL('image/png'), filename);
Utils.showToast('Screenshot downloaded', 'success');
```

To:

```javascript
// New (Email Sending)
const imageData = canvas.toDataURL('image/png');

// Send to backend API
const response = await fetch('/api/send-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        image: imageData,
        subject: 'Performance Dashboard Screenshot',
        recipients: CONFIG.EMAIL_RECIPIENTS
    })
});

if (response.ok) {
    Utils.showToast('Screenshot emailed successfully!', 'success');
} else {
    Utils.showToast('Failed to send email', 'error');
}
```

### 2. Update `config.js`

Add:
```javascript
EMAIL_RECIPIENTS: [
    'recipient1@example.com',
    'recipient2@example.com',
    'recipient3@example.com'
],
EMAIL_ENABLED: true
```

### 3. Create `/api/send-email.js`

Use one of the code examples above (SendGrid, Mailgun, or AWS SES)

---

## 💰 Cost Comparison

| Service | Free Tier | Paid Plan | Best For |
|---------|-----------|-----------|----------|
| **SendGrid** | 100/day forever | $15/month (40k) | Small teams |
| **Mailgun** | 5k/month (3 months) | $35/month (50k) | Medium teams |
| **AWS SES** | 1k/month (1 year) | $0.10 per 1k | High volume |

---

## 🚀 Quick Start (SendGrid - Easiest)

### 5-Minute Setup:

```bash
# 1. Install SendGrid
npm install @sendgrid/mail

# 2. Create API endpoint
mkdir -p api
cat > api/send-email.js << 'EOF'
const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

export default async function handler(req, res) {
    const { image, recipients } = req.body;
    
    await sgMail.send({
        to: recipients,
        from: 'noreply@yourdomain.com',
        subject: 'Dashboard Screenshot',
        text: 'Screenshot attached',
        attachments: [{
            content: image.split(',')[1],
            filename: 'dashboard.png',
            type: 'image/png',
            disposition: 'attachment'
        }]
    });
    
    res.status(200).json({ success: true });
}
EOF

# 3. Add API key to Vercel
vercel env add SENDGRID_API_KEY

# 4. Update config.js
# Add EMAIL_RECIPIENTS array

# 5. Uncomment email code in utils.js

# 6. Deploy
vercel --prod
```

**Done!** Emails will now be sent instead of downloaded.

---

## ❓ FAQ

### Q: Can I use Gmail to send emails?
**A:** Not directly. Gmail SMTP has security restrictions. Use SendGrid/Mailgun instead.

### Q: How many emails can I send?
**A:** Depends on your plan:
- SendGrid Free: 100/day
- Mailgun Free Trial: 5,000/month
- AWS SES: 1,000/month (first year free)

### Q: Can I send to multiple people?
**A:** Yes! Just add emails to `EMAIL_RECIPIENTS` array in config.js:
```javascript
EMAIL_RECIPIENTS: [
    'person1@example.com',
    'person2@example.com',
    'person3@example.com'
]
```

### Q: Will emails go to spam?
**A:** Depends on:
- ✅ Using verified domain (SendGrid/Mailgun provide sandbox domains)
- ✅ Proper SPF/DKIM records
- ✅ Not sending too many emails too fast

### Q: Can I customize the email?
**A:** Yes! Edit the `/api/send-email.js` file:
- Change subject line
- Add HTML email body
- Add company logo
- Add custom message

### Q: What if I don't want to set this up?
**A:** No problem! The current download feature works perfectly. Users can:
1. Click "Email Screenshot"
2. Image downloads
3. Attach to email manually

---

## 🎨 Email Template Example (HTML)

Want fancy emails? Use this:

```javascript
// In /api/send-email.js
const msg = {
    to: recipients,
    from: 'dashboard@yourcompany.com',
    subject: 'Dashboard Performance Report',
    html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #ec5b13;">Performance Dashboard Report</h2>
            <p>Hi Team,</p>
            <p>Please find attached the latest performance dashboard screenshot.</p>
            <p>Generated on: ${new Date().toLocaleDateString()}</p>
            <hr>
            <p style="font-size: 12px; color: #666;">
                This is an automated report from the Performance Pro Dashboard.
            </p>
        </div>
    `,
    attachments: [{
        content: image.split(',')[1],
        filename: `dashboard-${new Date().toISOString().split('T')[0]}.png`,
        type: 'image/png',
        disposition: 'attachment'
    }]
};
```

---

## ✅ Summary

**Current:** Download only (no setup needed)
**To Enable Email:** Choose service → Get API key → Create endpoint → Deploy
**Recommended:** SendGrid (easiest + free tier)
**Cost:** $0-15/month depending on volume

---

**Need help setting this up? Let me know which email service you prefer and I'll create the exact code for you!**
