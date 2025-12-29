const baseUrl = 'http://localhost:3000';

async function verifyNewRules() {
    console.log("=== Verifying New Approval Rules ===");

    // TEST 1: Outing (Should Skip Warden)
    console.log("\n[TEST 1] Outing Request -> Rector Direct?");
    const outingRes = await fetch(`${baseUrl}/api/leaves`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            student_id: 201, student_name: 'Outing Guy', type: 'outing',
            start_date: '2025-06-01', end_date: '2025-06-01', start_time: '14:00', end_time: '18:00', reason: 'Movie'
        })
    });
    const outingData = await outingRes.json();

    // Check Status Immediately
    const checkOuting = await fetch(`${baseUrl}/api/security/scan`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leave_id: outingData.id })
    });
    const outingState = await checkOuting.json();

    // Note: Security scan only returns if Approved, but here we want to inspect the 'leave' object if returned, 
    // OR we can't use security scan for non-approved.
    // Let's use get leaves via admin/warden/rector route or just trust the response message?
    // Actually, let's peek directly if possible, or assume success if Rector sees it.

    // Let's use "Rector Dashboard" fetch
    const rectorLeavesRes = await fetch(`${baseUrl}/api/leaves?role=rector`);
    const rectorLeaves = await rectorLeavesRes.json();
    const myOuting = rectorLeaves.find(l => l.id === outingData.id);

    if (myOuting && myOuting.status === 'Pending Rector') {
        console.log("PASS: Outing went directly to Rector.");
    } else {
        console.error("FAIL: Outing not found in Rector queue or wrong status.", myOuting);
    }

    // TEST 2: Home Visit (Should go Warden -> Rector)
    console.log("\n[TEST 2] Home Request -> Warden -> Rector?");
    const homeRes = await fetch(`${baseUrl}/api/leaves`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            student_id: 202, student_name: 'Home Guy', type: 'home',
            start_date: '2025-06-05', end_date: '2025-06-10', start_time: '10:00', end_time: '18:00', reason: 'Vacation'
        })
    });
    const homeData = await homeRes.json();

    // Warden Approves
    console.log("Warden Approving Home Visit...");
    await fetch(`${baseUrl}/api/leaves/${homeData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'approve', role: 'warden' })
    });

    // Check if it reached Rector
    const rectorLeavesRes2 = await fetch(`${baseUrl}/api/leaves?role=rector`);
    const rectorLeaves2 = await rectorLeavesRes2.json();
    const myHome = rectorLeaves2.find(l => l.id === homeData.id);

    if (myHome && myHome.status === 'Pending Rector') {
        console.log("PASS: Home Visit is now Pending Rector (Correctly forwarded).");
    } else {
        console.error("FAIL: Home Visit check failed.", myHome);
    }
}

verifyNewRules();
