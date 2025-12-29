const baseUrl = 'http://localhost:3000';

async function verifyOutingFlow() {
    console.log("=== Verifying Outing Approval Logic ===");

    // 1. Apply for Outing (Holiday)
    console.log("\n[APPLY] Applying for Outing (Holiday)...");
    const applyRes = await fetch(`${baseUrl}/api/leaves`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            student_id: 123,
            student_name: 'Outing Tester',
            type: 'outing',
            start_date: '2025-12-27', // Seeded holiday in server.js
            end_date: '2025-12-27',
            start_time: '14:00',
            end_time: '18:00',
            reason: 'Movie'
        })
    });
    const applyData = await applyRes.json();
    console.log("Apply Result:", applyData);
    const leaveId = applyData.id;

    // 2. Warden Approve
    console.log(`\n[WARDEN] Approving Leave ID: ${leaveId}...`);
    const wardenRes = await fetch(`${baseUrl}/api/leaves/${leaveId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'approve', role: 'warden' })
    });
    const wardenData = await wardenRes.json();
    console.log("Warden Response:", wardenData);

    // 3. Check Status
    console.log("\n[CHECK] Checking Final Status...");
    const checkRes = await fetch(`${baseUrl}/api/security/scan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leave_id: leaveId })
    });
    const checkData = await checkRes.json();

    // Status check logic
    if (checkData.success && checkData.leave.status === 'Approved') {
        console.log("PASS: Outing was Approved by Warden (Skipped Rector).");
    } else {
        console.log("FAIL: Status is:", checkData.leave ? checkData.leave.status : 'Unknown');
        // If fail, it might be Pending Rector
        if (checkData.leave && checkData.leave.status === 'Pending Rector') {
            console.log("FAIL REASON: Still went to Rector.");
        }
    }
}

verifyOutingFlow();
