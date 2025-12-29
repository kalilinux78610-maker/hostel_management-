import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function seedAllUsers() {
    console.log("🌱 Seeding students and staff into Supabase...");

    const users = [
        // Staff
        { username: 'admin', password: 'admin123', role: 'admin', name: 'Chief Warden' },
        { username: 'warden', password: 'warden123', role: 'warden', name: 'Warden Block A', hostel_block: 'A' },
        { username: 'rector', password: 'rector123', role: 'rector', name: 'Rector Block A', hostel_block: 'A' },
        { username: 'security', password: 'pass123', role: 'security', name: 'Chief Security', hostel_block: 'Gate 1' },

        // Students
        { username: 'student', password: 'student123', role: 'student', name: 'Rahul Kumar', hostel_block: 'A', room_number: '101' },
        { username: 'amit', password: 'amit123', role: 'student', name: 'Amit Singh', hostel_block: 'A', room_number: '102' },
        { username: 'priya', password: 'priya123', role: 'student', name: 'Priya Sharma', hostel_block: 'B', room_number: '201' },
        { username: 'sneha', password: 'sneha123', role: 'student', name: 'Sneha Patel', hostel_block: 'B', room_number: '202' },
        { username: 'vikram', password: 'vikram123', role: 'student', name: 'Vikram Mehta', hostel_block: 'C', room_number: '301' }
    ];

    for (const user of users) {
        // Using upsert with onConflict to avoid duplicates and allow updates
        const { data, error } = await supabase
            .from('users')
            .upsert([user], { onConflict: 'username' });

        if (error) {
            console.error(`❌ Error seeding ${user.username}:`, error.message);
        } else {
            console.log(`✅ Seeded ${user.username} (${user.role})`);
        }
    }
    console.log("🏁 Seeding complete! You can now login with the new accounts.");
}

seedAllUsers();
