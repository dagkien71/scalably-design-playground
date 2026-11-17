const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-checkout.html', 'utf8');

const osIdx = html.indexOf('Order Summary');
console.log('--- HTML around Order Summary (2000 chars before) ---');
console.log(html.substring(Math.max(0, osIdx - 2000), osIdx + 200));

