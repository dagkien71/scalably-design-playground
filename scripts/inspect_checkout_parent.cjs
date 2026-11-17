const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-checkout.html', 'utf8');

// Find all flex / grid containers in the checkout body
const idx = html.indexOf('Order Confirmation');
let parentSearch = html.substring(Math.max(0, idx - 1200), idx + 200);
console.log('--- Parent search before Order Confirmation ---');
console.log(parentSearch);

