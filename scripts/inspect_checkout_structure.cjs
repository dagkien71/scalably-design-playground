const fs = require('fs');

const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-checkout.html', 'utf8');

const backIdx = html.indexOf('id="goBack"');
console.log(html.slice(backIdx, backIdx + 1200));

