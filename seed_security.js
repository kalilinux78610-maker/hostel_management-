import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('./hostel_v5.db');

db.serialize(() => {
    // Check if security user exists
    db.get("SELECT * FROM users WHERE username = 'security'", (err, row) => {
        if (!row) {
            console.log("Seeding Security User...");
            db.run("INSERT INTO users (username, password, role, name, hostel_block, room_number) VALUES (?, ?, ?, ?, ?, ?)",
                ['security', 'pass123', 'security', 'Chief Security', 'Gate 1', 'S1'],
                (err) => {
                    if (err) console.error("Error:", err.message);
                    else console.log("Security User Seeded Successfully.");
                }
            );
        } else {
            console.log("Security User already exists.");
        }
    });
});
