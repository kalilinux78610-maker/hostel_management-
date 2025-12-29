const baseUrl = 'http://localhost:3000';

async function triggerNotifications() {
    console.log("=== Triggering Parent Notifications ===");

    // 1. Create a Leave
    const applyRes = await fetch(`${baseUrl}/api/leaves`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            student_id: 888, student_name: 'Notification Tester', type: 'home',
            start_date: '2025-10-10', end_date: '2025-10-12', start_time: '10:00', end_time: '18:00', reason: 'Test SMS'
        })
    });
    const leaveData = await applyRes.json();
    const leaveId = leaveData.id;
    console.log(`Created Leave ID: ${leaveId}`);

    // 2. Warden Approve (Status -> Pending Rector)
    await fetch(`${baseUrl}/api/leaves/${leaveId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'approve', role: 'warden' })
    });

    // 3. Rector Approve (Status -> Approved)
    await fetch(`${baseUrl}/api/leaves/${leaveId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'approve', role: 'rector' })
    });
    console.log("Leave Fully Approved.");

    // 4. Security Log EXIT -> Should Trigger "DEPARTED" SMS
    console.log("Simulating Check-OUT...");
    await fetch(`${baseUrl}/api/security/log`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leave_id: leaveId, action: 'exit' })
    });

    // 5. Security Log ENTRY -> Should Trigger "ARRIVED" SMS
    console.log("Simulating Check-IN...");
    await fetch(`${baseUrl}/api/security/log`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leave_id: leaveId, action: 'entry' })
    });

    console.log("Done. Check server logs for SMS messages.");
}

triggerNotifications();
