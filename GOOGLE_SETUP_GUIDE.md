# 🔑 Google Sheets Setup Guide

## 📋 Quick Setup Steps:

### **1. Create Google Service Account:**
1. Go to: https://console.cloud.google.com/
2. Select your project or create new one
3. Go to "IAM & Admin" → "Service Accounts"
4. Click "Create Service Account"
5. Name: `whatsapp-receiver`
6. Click "Create and Continue"
7. Skip roles (optional)
8. Click "Done"

### **2. Generate Credentials:**
1. Find your service account in the list
2. Click on the service account name
3. Go to "Keys" tab
4. Click "Add Key" → "Create new key"
5. Select "JSON"
6. Click "Create"
7. Download the JSON file

### **3. Share Google Sheet:**
1. Open your Google Sheet: https://docs.google.com/spreadsheets/d/1sKx-ooy2BJvt1dZMn0KSMN3XGTThz7I_DUtpBeiMIRY
2. Click "Share" button
3. Enter the service account email (from JSON file)
4. Give "Editor" permissions
5. Click "Send"

### **4. Enable Google Sheets API:**
1. Go to: https://console.cloud.google.com/apis/library/sheets.googleapis.com
2. Select your project
3. Click "Enable"

### **5. Setup Credentials File:**
1. Copy the downloaded JSON file content
2. Replace placeholders in `google-credentials.json`
3. Save the file in your project directory

---

## 🔧 Placeholders to Replace:

### **In google-credentials.json:**
```json
{
  "type": "service_account",
  "project_id": "YOUR_PROJECT_ID_HERE",
  "private_key_id": "YOUR_PRIVATE_KEY_ID_HERE",
  "private_key": "-----BEGIN PRIVATE KEY-----\nYOUR_ACTUAL_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n",
  "client_email": "YOUR_SERVICE_ACCOUNT_EMAIL@YOUR_PROJECT.iam.gserviceaccount.com",
  "client_id": "YOUR_CLIENT_ID_HERE",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/YOUR_CLIENT_ID_HERE"
}
```

### **Replace these values:**
- `YOUR_PROJECT_ID_HERE` → Your Google Cloud project ID
- `YOUR_PRIVATE_KEY_ID_HERE` → Private key ID from JSON
- `YOUR_ACTUAL_PRIVATE_KEY_HERE` → Full private key content
- `YOUR_SERVICE_ACCOUNT_EMAIL@YOUR_PROJECT.iam.gserviceaccount.com` → Service account email
- `YOUR_CLIENT_ID_HERE` → Client ID from JSON

---

## ✅ After Setup:

### **Test Integration:**
1. Restart server: `npm start`
2. Check status: Should show "Google Sheets: Enabled"
3. Send test message: Should appear in Google Sheets

### **Expected Result:**
```
✅ Google Sheets integration enabled
✅ Sheet exists: incoming_messages
✅ Message stored in Google Sheets: +1234567890
```

---

## 🎯 Benefits After Setup:

### **✅ What You'll Get:**
- **Real-time Google Sheets sync**
- **Automatic message storage**
- **Shareable attachment links**
- **Professional data organization**
- **Universal access to messages**
- **Complete backup system**

### **📊 Google Sheets Structure:**
- **Sheet ID**: 1sKx-ooy2BJvt1dZMn0KSMN3XGTThz7I_DUtpBeiMIRY
- **Sheet Name**: incoming_messages
- **Columns**: Message ID, From, To, Message, Timestamp, Attachment Link, etc.

---

## 🚀 Quick Alternative (If You Want to Skip Setup):

### **Use Local Storage Only:**
- ✅ **Works immediately** (current state)
- ✅ **No setup required**
- ✅ **Messages stored locally**
- ❌ **No Google Sheets sync**
- ❌ **No shareable links**

### **For Testing:**
```bash
npm run test
# This will work immediately without Google Sheets
```

---

**🎯 Recommendation: Set up Google credentials for full functionality!**
