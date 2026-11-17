const fs = require('fs');

const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-shop-item-detail.html', 'utf8');

const pNav = html.lastIndexOf('<nav aria-label="Bottom navigation"');
console.log('pNav:', pNav);
console.log(html.substring(pNav - 300, pNav));
