const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-about-us.html', 'utf8');

// Find the main section in auth-community-about-us.html
const idx = html.indexOf('About Us');
console.log('About Us at:', idx);
const pIdx = html.indexOf('About Us</p>');
console.log('About Us</p> at:', pIdx);
if (pIdx !== -1) {
  console.log(html.substring(pIdx, pIdx + 3000));
}

