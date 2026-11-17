const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-checkout.html', 'utf8');

// Find all img tags in auth-community-checkout.html
const imgRegex = /<img[^>]+src="([^"]+)"[^>]*>/g;
let match;
console.log('--- Images in Checkout ---');
while ((match = imgRegex.exec(html)) !== null) {
  console.log(match[0].slice(0, 150));
}

