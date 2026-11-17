const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-checkout.html', 'utf8');

// Find where Order Confirmation and Order Summary containers are defined
const ocIdx = html.indexOf('Order Confirmation');
console.log('--- Context around Order Confirmation ---');
console.log(html.substring(Math.max(0, ocIdx - 600), Math.min(html.length, ocIdx + 600)));

const osIdx = html.indexOf('Order Summary');
console.log('\n--- Context around Order Summary ---');
console.log(html.substring(Math.max(0, osIdx - 600), Math.min(html.length, osIdx + 600)));

