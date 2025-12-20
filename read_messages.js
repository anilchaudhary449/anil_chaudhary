const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./portfolio.db', sqlite3.OPEN_READONLY, (err) => {
    if (err) {
        console.error(err.message);
        process.exit(1);
    }
});

db.all(`SELECT * FROM contacts`, [], (err, rows) => {
    if (err) {
        throw err;
    }
    console.log('--- Database Content (contacts table) ---');
    if (rows.length === 0) {
        console.log('No messages found.');
    } else {
        rows.forEach((row) => {
            console.log(JSON.stringify(row, null, 2));
        });
    }
    db.close();
});
