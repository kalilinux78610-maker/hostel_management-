import admin from 'firebase-admin';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

try {
    console.log("Reading service account key...");
    const keyPath = join(__dirname, 'server', 'serviceAccountKey.json');
    if (!fs.existsSync(keyPath)) {
        throw new Error(`Key file not found at ${keyPath}`);
    }

    const serviceAccount = JSON.parse(fs.readFileSync(keyPath, 'utf8'));

    console.log("Initializing Firebase Admin...");
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
    console.log("✅ Firebase Admin Initialized successfully.");

    // Try a dry run send to a fake token to test credentials
    // We expect an error about the token being invalid, but NOT about authentication.
    const message = {
        token: 'fake-token-for-testing-connection-12345',
        notification: {
            title: 'Test Notification',
            body: 'This is a test to verify server credentials.'
        }
    };

    console.log("Attempting to send test message (dry run)...");
    admin.messaging().send(message, true) // dryRun = true
        .then((response) => {
            console.log('✅ Connection verified! (Dry run successful)');
        })
        .catch((error) => {
            if (error.code === 'messaging/registration-token-not-registered' ||
                error.code === 'messaging/invalid-argument') {
                console.log('✅ Connection verified! (Got expected "invalid token" error, which means Auth worked)');
            } else {
                console.error('❌ Connection failed:', error.code, error.message);
            }
        });

} catch (error) {
    console.error("❌ Configuration Error:", error.message);
}
