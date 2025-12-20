const http = require('http');

const options = {
    hostname: 'localhost',
    port: 3001,
    path: '/api/contacts',
    method: 'GET',
    headers: {
        'Authorization': 'Basic ' + Buffer.from('admin:password').toString('base64')
    }
};

const req = http.request(options, (res) => {
    let data = '';
    res.on('data', (chunk) => {
        data += chunk;
    });
    res.on('end', () => {
        console.log('Status Code:', res.statusCode);
        console.log('Body:', data);
    });
});

req.on('error', (error) => {
    console.error(error);
});

req.end();
