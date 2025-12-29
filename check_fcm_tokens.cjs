const { createClient } = require('@supabase/supabase-js');

// Update these with your Supabase credentials
const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const SUPABASE_KEY = 'YOUR_SUPABASE_KEY';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function checkFCMTokens() {
    console.log('🔍 Checking FCM tokens in database...\n');

    const { data, error } = await supabase
        .from('leave_requests')
        .select('id, student_name, type, status, parent_fcm_token, created_at')
        .order('created_at', { ascending: false })
        .limit(5);

    if (error) {
        console.log('❌ Error:', error.message);
        return;
    }

    if (!data || data.length === 0) {
        console.log('⚠️  No leave requests found');
        return;
    }

    console.log('📋 Recent Leave Requests:\n');
    data.forEach((leave, index) => {
        console.log(`${index + 1}. ID: ${leave.id}`);
        console.log(`   Student: ${leave.student_name}`);
        console.log(`   Type: ${leave.type}`);
        console.log(`   Status: ${leave.status}`);
        console.log(`   FCM Token: ${leave.parent_fcm_token ? '✅ Present (' + leave.parent_fcm_token.substring(0, 20) + '...)' : '❌ Missing'}`);
        console.log(`   Created: ${new Date(leave.created_at).toLocaleString()}`);
        console.log('');
    });
}

checkFCMTokens();
