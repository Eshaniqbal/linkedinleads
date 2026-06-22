// Test script to send an email with tracking link
const http = require('http');

// Data to send
const payload = JSON.stringify({
  emails: ['eshan@nogap.ai'],
  subject: 'Test Email with Company Name Display',
  body: '<p>Hi Eshan,</p><p>This is a test email to verify company name tracking works!</p><p>Click here to visit our website: <a href="https://nogap.ai">https://nogap.ai</a></p><p>Best regards,</p><p>NoGap AI</p>',
  isSandbox: false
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

console.log('Sending test email with real lead email...\n');

const req = http.request(options, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    console.log('Response status:', res.statusCode);
    console.log('Response:', data);
  });
});

req.on('error', (error) => {
  console.error('Error:', error);
});

req.write(payload);
req.end();
