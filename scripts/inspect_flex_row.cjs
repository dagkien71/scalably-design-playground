const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-checkout.html', 'utf8');

const sIdx = html.indexOf('lg:flex-row');
if (sIdx !== -1) {
  console.log('--- Context around lg:flex-row ---');
  console.log(html.substring(Math.max(0, sIdx - 500), Math.min(html.length, sIdx + 500)));
}

