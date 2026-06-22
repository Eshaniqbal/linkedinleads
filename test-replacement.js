// Test script to debug link replacement
const crypto = require('crypto');

// Helper function to generate tracked links from email body
function generateTrackedLinks(body, email, baseUrl) {
  const trackingId = crypto.randomBytes(16).toString('hex');
  
  let modifiedBody = body;
  
  // Replace double quotes hrefs
  modifiedBody = modifiedBody.replace(/<a\s+([^>]*?)href="([^"]+)"([^>]*?)>/gi, (match, before, originalUrl, after) => {
    const trackedUrl = `${baseUrl}/api/marketing/track?id=${trackingId}&url=${encodeURIComponent(originalUrl)}`;
    return `<a ${before}href="${trackedUrl}"${after}>`;
  });
  
  // Replace single quotes hrefs
  modifiedBody = modifiedBody.replace(/<a\s+([^>]*?)href='([^']+)'([^>]*?)>/gi, (match, before, originalUrl, after) => {
    const trackedUrl = `${baseUrl}/api/marketing/track?id=${trackingId}&url=${encodeURIComponent(originalUrl)}`;
    return `<a ${before}href='${trackedUrl}'${after}>`;
  });
  
  return { body: modifiedBody, trackingId };
}

// Test it
const testBody = '<p>Hi Eshan,</p><p>This is a test email from the lead dashboard.</p><p>Click here to visit our website: <a href="https://nogap.ai">https://nogap.ai</a></p><p>Best regards,</p><p>NoGap AI</p>';

console.log('Original:', testBody);
const result = generateTrackedLinks(testBody, 'eshan@nogap.ai', 'http://localhost:9090');

console.log('\nResult:', result);
