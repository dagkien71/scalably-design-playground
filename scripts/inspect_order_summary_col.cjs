const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-checkout.html', 'utf8');

const osIdx = html.indexOf('Order Summary');
console.log('--- HTML before Order Summary (1000 chars) ---');
console.log(html.substring(Math.max(0, osIdx - 1000), osIdx));

