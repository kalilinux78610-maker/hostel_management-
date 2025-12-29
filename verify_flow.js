// using global fetch in Node
// To be safe and minimal, I'll use standard 'http' module helper or just assume global fetch if using node 18+ (which is likely). 
// The environment seems to be Node. Let's try using global fetch (Node 18+).

async function testFlow() {
    const baseUrl = 'http://localhost:3000';

    async function login(username, password) {
        const res = await fetch(`${baseUrl}/api/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        return res.json();
    }

    async function applyLeave(studentId, name, startDate, endDate, type = 'home') {
        const res = await fetch(`${baseUrl}/api/leaves`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                student_id: studentId,
                student_name: name,
                type: type,
                start_date: startDate,
                end_date: endDate,
                start_time: '10:00',
                end_time: '18:00',
                reason: 'Verification Test'
            })
        });
        return res.json();
    }

    async function updateLeave(id, role, action) {
        const res = await fetch(`${baseUrl}/api/leaves/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action, role })
        });
        return res.json();
    }

    async function getLeaves(role, userId) {
        const res = await fetch(`${baseUrl}/api/leaves?role=${role}&user_id=${userId}`);
        return res.json();
    }

    console.log("=== Starting Verification Test ===");

    // 1. Login Student
    const studentAuth = await login('student', 'student123');
    if (!studentAuth.success) throw new Error('Student Login Failed');
    const student = studentAuth.user;
    console.log("Student Logged in:", student.name);

    // 2. Login Warden
    const wardenAuth = await login('warden', 'warden123');
    if (!wardenAuth.success) throw new Error('Warden Login Failed');
    console.log("Warden Logged in.");

    // 3. Login Rector
    const rectorAuth = await login('rector', 'rector123');
    if (!rectorAuth.success) throw new Error('Rector Login Failed');
    console.log("Rector Logged in.");

    // --- TEST CASE 1: Normal Day ---
    console.log("\n--- Test Case 1: Normal Leave ---");
    const normalStart = '2026-01-01'; // Future date, no holiday seeded
    const normalEnd = '2026-01-02';

    const applyNormal = await applyLeave(student.id, student.name, normalStart, normalEnd);
    console.log("Applied Normal Leave:", applyNormal);
    const normalLeaveId = applyNormal.id;

    // Warden Approves
    const wardenApproveNormal = await updateLeave(normalLeaveId, 'warden', 'approve');
    console.log("Warden Approved Normal:", wardenApproveNormal);

    // Check Status
    const leavesAfterNormal = await getLeaves('student', student.id);
    const normalLeave = leavesAfterNormal.find(l => l.id === normalLeaveId);
    console.log("Normal Leave Status:", normalLeave.status);

    if (normalLeave.status !== 'Approved') console.error("FAIL: Normal leave should be 'Approved'");
    else console.log("PASS: Normal leave approved.");


    // --- TEST CASE 2: Holiday ---
    console.log("\n--- Test Case 2: Holiday Leave ---");
    // Seeded holiday is tomorrow (computed dynamically in server.js, so let's use a date we explicitly seed or hope the server seed works).
    // The server seeded: const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
    // Let's seed a specific holiday now to be sure.

    // Seed Holiday
    const holidayDate = '2026-12-25';
    await fetch(`${baseUrl}/api/calendar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: holidayDate, description: 'Xmas', is_holiday: true })
    });
    console.log(`Seeded Holiday for ${holidayDate}`);

    // Apply Holiday Leave (Type: Outing - Should trigger Rector)
    const applyHoliday = await applyLeave(student.id, student.name, holidayDate, holidayDate, 'outing');
    console.log("Applied Holiday Leave (Outing):", applyHoliday);
    const holidayLeaveId = applyHoliday.id;

    if (!applyHoliday.message.includes('Rector')) console.error("FAIL: Should warn about Rector approval");

    // Warden Approves
    const wardenApproveHoliday = await updateLeave(holidayLeaveId, 'warden', 'approve');
    console.log("Warden Approved Holiday:", wardenApproveHoliday);

    // Check Status (Should be Pending Rector)
    let leavesAfterWarden = await getLeaves('student', student.id);
    let holidayLeave = leavesAfterWarden.find(l => l.id === holidayLeaveId);
    console.log("Holiday Leave Status After Warden:", holidayLeave.status);

    if (holidayLeave.status !== 'Pending Rector') console.error("FAIL: Status should be 'Pending Rector'");
    else console.log("PASS: Status is 'Pending Rector'.");

    // Rector Approves
    const rectorApprove = await updateLeave(holidayLeaveId, 'rector', 'approve');
    console.log("Rector Approved:", rectorApprove);

    // Check Status (Should be Approved)
    let leavesAfterRector = await getLeaves('student', student.id);
    holidayLeave = leavesAfterRector.find(l => l.id === holidayLeaveId);
    console.log("Holiday Leave Status After Rector:", holidayLeave.status);

    if (holidayLeave.status !== 'Approved') console.error("FAIL: Status should be 'Approved'");
    else console.log("PASS: Status is 'Approved'.");

    // --- TEST CASE 3: Holiday HOME Leave (Should bypass Rector) ---
    console.log("\n--- Test Case 3: Holiday HOME Leave ---");
    const applyHomeHoliday = await applyLeave(student.id, student.name, holidayDate, holidayDate); // Re-using holiday date
    // Note: applyLeave defaults type to 'home' in my helper, let's make sure Helper sets type='home'
    console.log("Applied Holiday Home Leave:", applyHomeHoliday);

    // Check message (Should NOT warn about Rector)
    if (applyHomeHoliday.message.includes('Rector')) console.error("FAIL: Should NOT warn about Rector for Home visit");
    else console.log("PASS: No warning for Home visit.");

    const homeHolidayId = applyHomeHoliday.id;

    // Warden Approves
    const wardenApproveHome = await updateLeave(homeHolidayId, 'warden', 'approve');
    console.log("Warden Approved Home Holiday:", wardenApproveHome);

    // Check Status (Should be Approved, NOT Pending Rector)
    let leavesAfterHomeWarden = await getLeaves('student', student.id);
    let homeLeave = leavesAfterHomeWarden.find(l => l.id === homeHolidayId);
    console.log("Home Leave Status After Warden:", homeLeave.status);

    if (homeLeave.status !== 'Approved') console.error("FAIL: Home leave should be 'Approved' immediately");
    else console.log("PASS: Home leave is 'Approved' immediately.");

}

testFlow().catch(console.error);
