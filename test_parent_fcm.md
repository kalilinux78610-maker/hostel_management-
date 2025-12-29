# Testing Parent FCM Notifications

## Prerequisites
1. ✅ Firebase project configured
2. ✅ `google-services.json` in Android app
3. ✅ `serviceAccountKey.json` in server folder
4. ✅ Server running on port 3000
5. ✅ Phone and computer on same WiFi network

## Step-by-Step Testing Guide

### **Step 1: Check FCM Token Generation**

1. **Open the Flutter app** on your physical device
2. **Login as a student** (e.g., username: `S001`, password: `password123`)
3. **Check the Flutter console** for this log:
   ```
   🔔 FCM Token: <long-token-string>
   ```
   - If you see this, FCM is working! ✅
   - If not, check Firebase setup ❌

### **Step 2: Apply for Leave (This Saves the FCM Token)**

1. **Navigate to "Apply Leave"** from Student Dashboard
2. **Fill in the form:**
   - Leave Type: `home` or `outing`
   - Start Date: Tomorrow
   - End Date: Day after tomorrow
   - Reason: "Testing FCM notifications"
3. **Submit the request**
4. **Check the Flutter console** - you should see:
   ```
   📡 API Request: POST http://192.168.0.155:3000/api/leaves
   ```

### **Step 3: Verify Token is Saved in Database**

Run this query in your Supabase SQL editor:

```sql
SELECT id, student_name, type, status, parent_fcm_token 
FROM leave_requests 
ORDER BY created_at DESC 
LIMIT 5;
```

**Expected Result:**
- The latest leave request should have a `parent_fcm_token` value (long string)
- If it's empty or NULL, the token wasn't sent properly ❌

### **Step 4: Trigger a Notification (Security Scan)**

This is when the parent should receive a notification:

1. **Login as Security** (username: `SEC001`, password: `password123`)
2. **Go to Security Dashboard**
3. **Find the pending leave request** you just created
4. **Click "Scan/Check Out"** button
5. **This should trigger a notification** to the parent's FCM token

### **Step 5: Check Server Logs**

In your server terminal, you should see:

```
✅ Notification sent successfully to parent
```

OR if there's an error:

```
❌ Failed to send notification: <error-message>
```

### **Step 6: Check Phone for Notification**

- **If app is in foreground:** You should see a console log in Flutter
- **If app is in background:** You should see a system notification
- **If app is closed:** You should see a system notification

---

## Common Issues & Solutions

### ❌ **No FCM Token Generated**

**Problem:** Console doesn't show "🔔 FCM Token"

**Solutions:**
1. Check `google-services.json` is in the correct location
2. Rebuild the app: `flutter clean && flutter run`
3. Check Firebase project settings
4. Ensure device has Google Play Services (for Android)

### ❌ **Token Not Saved in Database**

**Problem:** `parent_fcm_token` is NULL in database

**Solutions:**
1. Check if the column exists in Supabase:
   ```sql
   ALTER TABLE leave_requests 
   ADD COLUMN IF NOT EXISTS parent_fcm_token TEXT;
   ```
2. Check Flutter console for errors when applying leave
3. Verify API request includes the token

### ❌ **Notification Not Received**

**Problem:** Token is saved but no notification appears

**Solutions:**
1. Check `serviceAccountKey.json` is valid
2. Verify Firebase Admin SDK is initialized in server
3. Check server logs for FCM errors
4. Test with a simple notification script (see below)

### ❌ **Network Error**

**Problem:** "Network Error: SocketException"

**Solutions:**
1. Verify phone and PC are on same WiFi
2. Check IP address is correct (192.168.0.155)
3. Ensure server is running on port 3000
4. Check Windows Firewall isn't blocking port 3000

---

## Manual FCM Test Script

Create a file `test_fcm_send.js` in the server folder:

```javascript
const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

// Replace with actual FCM token from database
const TEST_TOKEN = 'PASTE_YOUR_FCM_TOKEN_HERE';

const message = {
  notification: {
    title: '🧪 Test Notification',
    body: 'If you see this, FCM is working!'
  },
  token: TEST_TOKEN
};

admin.messaging().send(message)
  .then((response) => {
    console.log('✅ Successfully sent message:', response);
    process.exit(0);
  })
  .catch((error) => {
    console.log('❌ Error sending message:', error);
    process.exit(1);
  });
```

**Run it:**
```bash
node test_fcm_send.js
```

---

## Quick Verification Checklist

- [ ] FCM token appears in Flutter console
- [ ] Leave request submitted successfully
- [ ] Token saved in database (check Supabase)
- [ ] Security scan triggers notification
- [ ] Notification received on phone
- [ ] Server logs show success message

---

## Need Help?

If you're stuck, check:
1. Flutter console for errors
2. Server terminal for errors
3. Supabase logs
4. Firebase Console > Cloud Messaging section

---

## Quick Test Commands

### Test FCM Notification Directly
```bash
# Get the FCM token from Flutter console first, then run:
node test_fcm_notification.cjs YOUR_ACTUAL_TOKEN_HERE
```

### Check Database for Saved Tokens
```bash
# First update check_fcm_tokens.cjs with your Supabase credentials
node check_fcm_tokens.cjs
```

