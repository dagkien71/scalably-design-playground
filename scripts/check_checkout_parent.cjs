const fs = require('fs');

const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-checkout.html', 'utf8');

const targetIdx = html.indexOf('checkout-not-have-container-bg-white');
console.log('Context around checkout-not-have-container-bg-white:');
console.log(html.slice(Math.max(0, targetIdx - 300), targetIdx + 500));

