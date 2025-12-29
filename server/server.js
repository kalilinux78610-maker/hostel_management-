import express from 'express';
import cors from 'cors';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';
import admin from 'firebase-admin';

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Supabase Setup
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error("❌ ERROR: SUPABASE_URL and SUPABASE_ANON_KEY must be set in .env");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);
console.log("Connected to Supabase.");

// Initialize Firebase Admin
if (!admin.apps.length) {
    try {
        const serviceAccount = JSON.parse(fs.readFileSync('./server/serviceAccountKey.json', 'utf8'));
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount)
        });
        console.log("🔥 Firebase Admin Initialized");
    } catch (e) {
        console.error("⚠️ Firebase Admin Initialization Failed:", e.message);
    }
}

// Seeding is now handled via SQL Editor in Supabase dashboard.
// You can also use the supabase.from('users').insert(...) if needed.

// --- Routes ---

// Login
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    console.log(`[LOGIN] User: ${username}`);

    if (!username || !password) return res.status(400).json({ success: false, message: 'Missing credentials' });

    const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('username', username)
        .single();

    if (error) {
        if (error.code === 'PGRST116') { // Not found
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
        return res.status(500).json({ error: error.message });
    }

    if (user.password !== password) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const { password: _, ...userData } = user;
    res.json({ success: true, user: userData });
});

// --- Calendar Routes ---
app.get('/api/calendar', async (req, res) => {
    const { data, error } = await supabase.from('college_calendar').select('*');
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

app.post('/api/calendar', async (req, res) => {
    const { date, description, is_holiday } = req.body;
    const { data, error } = await supabase
        .from('college_calendar')
        .insert([{ date, description, is_holiday: is_holiday ? 1 : 0 }])
        .select()
        .single();

    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true, id: data.id });
});

// Helper: Check for holidays in range
async function checkHoliday(startDate, endDate) {
    const { count, error } = await supabase
        .from('college_calendar')
        .select('*', { count: 'exact', head: true })
        .gte('date', startDate)
        .lte('date', endDate)
        .eq('is_holiday', 1);

    if (error) return false;
    return count > 0;
}

// Get Leaves
app.get('/api/leaves', async (req, res) => {
    const { role, user_id } = req.query;
    let query = supabase.from('leave_requests').select('*').order('id', { ascending: false });

    if (role === 'student') {
        query = query.eq('student_id', user_id);
    } else if (role === 'rector') {
        query = query.eq('current_level', 'rector');
    }

    const { data, error } = await query;
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

// Apply Leave (Student)
app.post('/api/leaves', async (req, res) => {
    const { student_id, student_name, type, start_date, end_date, start_time, end_time, reason, parent_fcm_token } = req.body;

    const isHoliday = await checkHoliday(start_date, end_date);
    const is_holiday_request = isHoliday ? 1 : 0;

    // RULE CHANGE: Outing goes direct to Rector. Home/Others start at Warden.
    let current_level = 'warden';
    let status = 'Pending';
    let warden_status = 'Pending';
    let rector_status = 'Pending';

    if (type === 'outing') {
        current_level = 'rector';
        status = 'Pending Rector';
        warden_status = 'Skipped';
    }

    const { data, error } = await supabase
        .from('leave_requests')
        .insert([{
            student_id, student_name, type, start_date, end_date, start_time, end_time, reason,
            status, warden_status, rector_status, current_level, is_holiday_request,
            parent_fcm_token // Store the token
        }])
        .select()
        .single();

    if (error) return res.status(500).json({ error: error.message });

    // Message Logic
    let msg = 'Leave applied successfully.';
    if (!isHoliday) {
        msg = 'Applied. Working days require Rector approval.';
    } else if (isHoliday && type !== 'home') {
        msg = 'Applied. Special holiday execution requires Rector approval.';
    } else {
        msg = 'Applied. Holiday Home visit requires Warden approval.';
    }

    res.json({ success: true, id: data.id, message: msg });
});

// Update Leave Status (Approval Flow)
app.put('/api/leaves/:id', async (req, res) => {
    const { action, role } = req.body; // action: 'approve' | 'reject'
    const { id } = req.params;

    const { data: leave, error: fetchError } = await supabase
        .from('leave_requests')
        .select('*')
        .eq('id', id)
        .single();

    if (fetchError || !leave) return res.status(404).json({ error: 'Leave not found' });

    let updates = {};

    if (role === 'warden') {
        if (action === 'approve') {
            updates = {
                warden_status: 'Approved',
                current_level: 'rector',
                status: 'Pending Rector'
            };
        } else { // Reject
            updates = {
                warden_status: 'Rejected',
                status: 'Rejected'
            };
        }
    } else if (role === 'rector') {
        if (action === 'approve') {
            updates = {
                rector_status: 'Approved',
                status: 'Approved'
            };
        } else {
            updates = {
                rector_status: 'Rejected',
                status: 'Rejected'
            };
        }
    }

    if (Object.keys(updates).length > 0) {
        const { error: updateError } = await supabase
            .from('leave_requests')
            .update(updates)
            .eq('id', id);

        if (updateError) return res.status(500).json({ error: updateError.message });
        res.json({ success: true, message: `Leave updated by ${role}` });
    } else {
        res.status(400).json({ error: 'Invalid action or role' });
    }
});

// --- SECURITY ENDPOINTS ---

// Scan/Get Leave Details
app.post('/api/security/scan', async (req, res) => {
    const { leave_id } = req.body;
    const { data: leave, error } = await supabase
        .from('leave_requests')
        .select('*')
        .eq('id', leave_id)
        .single();

    if (error) {
        if (error.code === 'PGRST116') return res.status(404).json({ error: 'Invalid Pass ID' });
        return res.status(500).json({ error: error.message });
    }

    if (leave.status !== 'Approved') {
        return res.json({ success: false, message: 'Pass is NOT Approved', leave });
    }

    res.json({ success: true, leave });
});

// Log Exit/Entry
app.post('/api/security/log', async (req, res) => {
    const { leave_id, action } = req.body; // action: 'exit' | 'entry'
    const timestamp = new Date().toLocaleString();

    const updateField = action === 'exit' ? 'actual_out_time' : 'actual_in_time';

    const { error: updateError } = await supabase
        .from('leave_requests')
        .update({ [updateField]: timestamp })
        .eq('id', leave_id);

    if (updateError) return res.status(500).json({ error: updateError.message });

    // --- SMART FEATURE: Parent Notification (FCM) ---
    const { data: leave } = await supabase
        .from('leave_requests')
        .select('student_name, parent_fcm_token') // You need a new column 'parent_fcm_token'
        .eq('id', leave_id)
        .single();

    if (leave) {
        // SMS Log (Mock)
        console.log(`\n[📱 SMS SENT to Parent of ${leave.student_name}]: Your child has ${action === 'exit' ? 'DEPARTED from' : 'ARRIVED at'} the hostel at ${timestamp}.`);

        // FCM Notification
        if (leave.parent_fcm_token) {
            const message = {
                notification: {
                    title: 'Hostel Update',
                    body: `Your child ${leave.student_name} has ${action === 'exit' ? 'LEFT' : 'RETURNED to'} the hostel.`
                },
                token: leave.parent_fcm_token
            };
            try {
                await admin.messaging().send(message);
                console.log(`✅ Push Notification SENT to ${leave.student_name}'s parent`);
            } catch (error) {
                console.error(`❌ Push Notification FAILED: ${error.message}`);
            }
        }
    }

    res.json({ success: true, message: `Logged ${action} at ${timestamp}. 📱 Parent Notified.`, timestamp });
});

// --- SOS ALERTS ---
app.post('/api/sos', async (req, res) => {
    const { student_id, student_name, room_number, hostel_block } = req.body;
    const { data, error } = await supabase
        .from('sos_alerts')
        .insert([{ student_id, student_name, room_number, hostel_block }])
        .select()
        .single();

    if (error) return res.status(500).json({ error: error.message });

    console.log(`\n[🚨 EMERGENCY SOS]: Student ${student_name} (Room ${room_number}, Block ${hostel_block}) has triggered an alert!`);
    res.json({ success: true, id: data.id, message: "🚨 SOS Alert Sent! Help is on the way." });
});

app.get('/api/sos', async (req, res) => {
    const { data, error } = await supabase
        .from('sos_alerts')
        .select('*')
        .eq('status', 'Active')
        .order('id', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

app.put('/api/sos/:id', async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const { error } = await supabase
        .from('sos_alerts')
        .update({ status })
        .eq('id', id);

    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true, message: `SOS #${id} marked as ${status}` });
});

// --- COMPLAINT BOX ---
app.post('/api/complaints', async (req, res) => {
    const { student_id, student_name, category, description } = req.body;
    const { data, error } = await supabase
        .from('complaints')
        .insert([{ student_id, student_name, category, description }])
        .select()
        .single();

    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true, id: data.id, message: "✅ Complaint submitted successfully." });
});

app.get('/api/complaints', async (req, res) => {
    const { student_id, role } = req.query;
    let query = supabase.from('complaints').select('*').order('id', { ascending: false });

    if (role === 'student') {
        query = query.eq('student_id', student_id);
    }

    const { data, error } = await query;
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

app.put('/api/complaints/:id', async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const { error } = await supabase
        .from('complaints')
        .update({ status })
        .eq('id', id);

    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true, message: `Complaint #${id} marked as ${status}` });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
