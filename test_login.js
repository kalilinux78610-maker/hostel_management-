async function testLogin() {
    console.log("Testing Login with 'warden' / 'warden123'...");
    try {
        const response = await fetch('http://localhost:3000/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: 'warden', password: 'warden123' })
        });

        const data = await response.json();
        console.log("Response Status:", response.status);
        console.log("Response Data:", data);

        if (data.success) {
            console.log("✅ LOGIN SUCCESS");
        } else {
            console.log("❌ LOGIN FAILED");
        }
    } catch (error) {
        console.error("Fetch Error:", error);
    }
}

testLogin();
