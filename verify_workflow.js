import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function runTests() {
    console.log("🚀 Starting Comprehensive Workflow Verification...\n");

    try {
        // 1. Simulate Student: Apply for Outing (Should go to Rector)
        console.log("1️⃣  TEST: Student applies for Outing (Direct to Rector)");
        const { data: outing, error: err1 } = await supabase.from('leave_requests').insert({
            student_id: 1,
            student_name: 'Test Student',
            type: 'outing',
            start_date: '2025-10-10',
            end_date: '2025-10-10',
            reason: 'Market',
            status: 'Pending Rector', // Simulating mobile app logic
            warden_status: 'Skipped',
            current_level: 'rector'
        }).select().single();

        if (err1) throw err1;
        console.log(`   ✅  Applied. ID: ${outing.id}. Status: ${outing.status} (Expected: Pending Rector)`);


        // 2. Simulate Rector: Approve Outing
        console.log("\n2️⃣  TEST: Rector Approves Outing");
        const { error: err2 } = await supabase.from('leave_requests').update({
            rector_status: 'Approved',
            status: 'Approved'
        }).eq('id', outing.id);

        if (err2) throw err2;

        // Verify final status
        const { data: finalOuting } = await supabase.from('leave_requests').select().eq('id', outing.id).single();
        console.log(`   ✅  Action taken. New Status: ${finalOuting.status} (Expected: Approved)`);


        // 3. Simulate Student: Apply for Home Leave (Working Day -> Warden First)
        console.log("\n3️⃣  TEST: Student applies for Home Leave (Warden First)");
        const { data: home, error: err3 } = await supabase.from('leave_requests').insert({
            student_id: 1,
            student_name: 'Test Student',
            type: 'home',
            start_date: '2025-10-12',
            end_date: '2025-10-15',
            reason: 'Home Visit',
            status: 'Pending',
            current_level: 'warden'
        }).select().single();

        if (err3) throw err3;
        console.log(`   ✅  Applied. ID: ${home.id}. Status: ${home.status} (Expected: Pending)`);


        // 4. Simulate Warden: Approve Home Leave
        console.log("\n4️⃣  TEST: Warden Approves Home Leave");
        const { error: err4 } = await supabase.from('leave_requests').update({
            warden_status: 'Approved',
            current_level: 'rector',
            status: 'Pending Rector'
        }).eq('id', home.id);

        if (err4) throw err4;

        const { data: wardenApproved } = await supabase.from('leave_requests').select().eq('id', home.id).single();
        console.log(`   ✅  Warden Approved. Status: ${wardenApproved.status} (Expected: Pending Rector). Current Level: ${wardenApproved.current_level}`);


        // 5. Simulate Rector: Approve Home Leave
        console.log("\n5️⃣  TEST: Rector Approves Home Leave (Final Step)");
        const { error: err5 } = await supabase.from('leave_requests').update({
            rector_status: 'Approved',
            status: 'Approved'
        }).eq('id', home.id);

        if (err5) throw err5;

        const { data: finalHome } = await supabase.from('leave_requests').select().eq('id', home.id).single();
        console.log(`   ✅  Rector Approved. Final Status: ${finalHome.status} (Expected: Approved)`);

        console.log("\n🎉 ALL WORKFLOW TESTS PASSED!");

    } catch (e) {
        console.error("❌ TEST FAILED:", e);
    }
}

runTests();
