const baseUrl = 'http://localhost:3000';

async function verifySecurityFlow() {
    console.log("=== Starting Security Feature Verification ===");

    // --- Helper Functions ---
    async function applyLeave(studentId, name) {
        const res = await fetch(`${baseUrl}/api/leaves`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                student_id: studentId,
                student_name: name,
                type: 'home',
                start_date: '2026-05-01',
                end_date: '2026-05-02',
                start_time: '10:00',
                end_time: '18:00',
                reason: 'Security Test'
            })
        });
        return await res.json();
    }

    async function updateLeave(id, role, action) {
        const res = await fetch(`${baseUrl}/api/leaves/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action, role })
        });
        return await res.json();
    }

    // 1. Create and Approve a Leave
    console.log("\n[SETUP] Creating and Approving a Leave...");
    const applyRes = await applyLeave(999, 'Test Student'); // Assuming ID 999 exists or server doesn't check existence strictly for this

    // Actually, server doesn't validate student_id existence in users table for basic inserts, but let's use a real one if possible or just rely on lenient DB
    // To be safe, let's login as warden to approve it.

    const leaveId = applyRes.id;
    console.log(`Created Leave ID: ${leaveId}`);

    await updateLeave(leaveId, 'warden', 'approve');
    console.log("Warden Approved.");

    // 2. Login as Security
    console.log("\n[LOGIN] Security Guard...");
    const loginRes = await fetch(`${baseUrl}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'security', password: 'pass123' })
    });
    const loginData = await loginRes.json();

    if (loginData.success) {
        console.log("Security Login Code: SUCCESS");
    } else {
        console.error("Security Login Code: FAIL", loginData);
        return;
    }

    // 3. Scan Pass (Verify)
    console.log(`\n[SCAN] Scanning Pass ID: ${leaveId}...`);
    const scanRes = await fetch(`${baseUrl}/api/security/scan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leave_id: leaveId })
    });
    const scanData = await scanRes.json();
    console.log("Scan Result Success:", scanData.success);

    if (!scanData.success) {
        console.error("FAIL: Could not verify pass.");
        console.log(scanData);
        return;
    }

    // 4. Log Exit
    console.log("\n[LOG] Marking EXIT...");
    const exitRes = await fetch(`${baseUrl}/api/security/log`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leave_id: leaveId, action: 'exit' })
    });
    const exitData = await exitRes.json();
    console.log("Exit Log Message:", exitData.message);

    // 5. Log Entry
    console.log("\n[LOG] Marking ENTRY...");
    const entryRes = await fetch(`${baseUrl}/api/security/log`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leave_id: leaveId, action: 'entry' })
    });
    const entryData = await entryRes.json();
    console.log("Entry Log Message:", entryData.message);

    // 6. Verify Logs persisted
    console.log("\n[VERIFY] Checking persisted timestamps...");
    const reScanRes = await fetch(`${baseUrl}/api/security/scan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leave_id: leaveId })
    });
    const finalData = await reScanRes.json();
    console.log("Final Leave State:", {
        id: finalData.leave.id,
        out: finalData.leave.actual_out_time,
        in: finalData.leave.actual_in_time
    });

    if (finalData.leave.actual_out_time && finalData.leave.actual_in_time) {
        console.log("PASS: Security Checkpoint System Verified!");
    } else {
        console.error("FAIL: Timestamps not updated correctly.");
    }
}

verifySecurityFlow();
