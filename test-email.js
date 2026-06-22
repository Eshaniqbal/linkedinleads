// Test script to send an email with tracking link
const http = require('http');

// Data to send
const payload = JSON.stringify({
  emails: ['test@example.com'],
  subject: 'Test Email with Tracking Link',
  body: '<p>Hi Eshan,</p><p>This is a test email from the lead dashboard.</p><p>Click here to visit our website: <a href="https://nogap.ai">https://nogap.ai</a></p><p>Best regards,</p><p>NoGap AI</p>',
  isSandbox: true
});

// Options for the POST request
const options = {
  hostname: 'localhost',
  port: 9090,
  path: '/api/marketing/send',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(payload)
  }
};

console.log('Sending test email...\n');

const req = http.request(options, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    console.log('Response status:', res.statusCode);
    console.log('Response:', JSON.parse(data));
  });
});

req.on('error', (error) => {
  console.error('Error:', error);
});

req.write(payload);
req.end();
