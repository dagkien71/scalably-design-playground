const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const wIndex = html.indexOf('wallet_icon_anim');
if (wIndex !== -1) {
  console.log('--- Context around wallet_icon_anim ---');
  console.log(html.substring(Math.max(0, wIndex - 300), Math.min(html.length, wIndex + 400)));
}

