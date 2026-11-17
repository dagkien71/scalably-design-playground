const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-checkout.html', 'utf8');

const tIdx = html.indexOf('alt="Template image"');
if (tIdx !== -1) {
  console.log(html.substring(Math.max(0, tIdx - 50), Math.min(html.length, tIdx + 300)));
}

