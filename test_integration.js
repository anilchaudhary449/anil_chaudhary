const http = require('http');

function makeRequest(data) {
    return new Promise((resolve, reject) => {
        const postData = JSON.stringify(data);
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: '/submit-contact',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(postData)
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                // Try parsing JSON, if fail return raw
                try {
                    resolve({ statusCode: res.statusCode, body: JSON.parse(body) });
                } catch (e) {
                    resolve({ statusCode: res.statusCode, body: body });
                }
            });
        });

        req.on('error', (e) => reject(e));
        req.write(postData);
        req.end();
    });
}

async function runTests() {
    console.log('Running tests...');

    // Test 1: Successful submission
    try {
        const res1 = await makeRequest({
            name: 'Test User',
            email: 'test@example.com',
            message: 'This is a test message.'
        });
        console.log('Test 1 (Success):', res1.statusCode === 201 ? 'PASS' : 'FAIL', res1.body);
    } catch (e) { console.error('Test 1 Error:', e.message); }

    // Test 2: Invalid email
    try {
        const res2 = await makeRequest({
            name: 'Test User',
            email: 'invalid-email',
            message: 'Message'
        });
        console.log('Test 2 (Invalid Email):', res2.statusCode === 400 ? 'PASS' : 'FAIL', res2.body);
    } catch (e) { console.error('Test 2 Error:', e.message); }

    // Test 3: Missing fields
    try {
        const res3 = await makeRequest({
            name: 'Test User',
            message: 'No email'
        });
        console.log('Test 3 (Missing Fields):', res3.statusCode === 400 ? 'PASS' : 'FAIL', res3.body);
    } catch (e) { console.error('Test 3 Error:', e.message); }

    process.exit(0);
}

// Wait for server to start roughly
setTimeout(runTests, 2000);
