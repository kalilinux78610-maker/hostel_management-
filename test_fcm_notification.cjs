const admin = require('firebase-admin');
const serviceAccount = require('./server/serviceAccountKey.json');

// Initialize Firebase Admin
if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
}

// Get token from command line argument
const token = process.argv[2];

if (!token) {
    console.log('❌ Usage: node test_fcm_notification.cjs <FCM_TOKEN>');
    console.log('\nTo get the FCM token:');
    console.log('1. Run the Flutter app');
    console.log('2. Check the console for: 🔔 FCM Token: <token>');
    console.log('3. Copy that token and run: node test_fcm_notification.cjs <token>');
    process.exit(1);
}

console.log('🧪 Testing FCM notification...');
console.log('📱 Token:', token.substring(0, 20) + '...');

const message = {
    notification: {
        title: '🧪 Test Notification',
        body: 'If you see this, FCM notifications are working perfectly! ✅'
    },
    data: {
        type: 'test',
        timestamp: new Date().toISOString()
    },
    token: token
};

admin.messaging().send(message)
    .then((response) => {
        console.log('✅ Successfully sent test notification!');
        console.log('📨 Message ID:', response);
        console.log('\n✨ Check your phone - you should see the notification!');
        process.exit(0);
    })
    .catch((error) => {
        console.log('❌ Error sending notification:', error.message);
        console.log('\nCommon issues:');
        console.log('- Invalid FCM token (expired or wrong)');
        console.log('- serviceAccountKey.json is incorrect');
        console.log('- Firebase project mismatch');
        process.exit(1);
    });
