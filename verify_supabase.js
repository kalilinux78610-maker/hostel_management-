import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || supabaseUrl.includes('your_supabase_project_url')) {
    console.error("❌ ERROR: Please set your SUPABASE_URL in the .env file.");
    process.exit(1);
}

if (!supabaseKey || supabaseKey.includes('your_supabase_anon_key')) {
    console.error("❌ ERROR: Please set your SUPABASE_ANON_KEY in the .env file.");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
    console.log("🔄 Testing Supabase connection...");

    try {
        const { data, error, count } = await supabase
            .from('users')
            .select('*', { count: 'exact', head: true });

        if (error) {
            console.error("❌ Connection failed:", error.message);
            console.log("\n💡 Tip: Make sure you have run the schema in the Supabase SQL Editor.");
        } else {
            console.log("✅ Successfully connected to Supabase!");
            console.log(`📊 Schema Check: 'users' table exists. Current count: ${count ?? 0}`);
        }
    } catch (err) {
        console.error("❌ Unexpected Error:", err.message);
    }
}

testConnection();
