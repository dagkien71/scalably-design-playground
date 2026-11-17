const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-checkout.html', 'utf8');

// Find everything between #sidebar and Order Confirmation
const sidebarIdx = html.indexOf('id="sidebar"');
const ocIdx = html.indexOf('Order Confirmation');

console.log('HTML between #sidebar and Order Confirmation:');
console.log(html.substring(sidebarIdx, ocIdx + 100));

