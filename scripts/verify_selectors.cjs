const fs = require('fs');

const detailHtml = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-card-detail.html', 'utf8');
const checkoutHtml = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-checkout.html', 'utf8');

console.log('--- In Card Detail ---');
console.log('Has .gallery-wrapper:', detailHtml.includes('gallery-wrapper'));
console.log('Has #itemName:', detailHtml.includes('id="itemName"'));
console.log('Classes on checkout-not-have-container-bg-white:');
const m1 = detailHtml.match(/<div[^>]*class="[^"]*checkout-not-have-container-bg-white[^"]*"[^>]*>/g);
console.log(m1);

console.log('\n--- In Checkout Page ---');
console.log('Has .gallery-wrapper:', checkoutHtml.includes('gallery-wrapper'));
console.log('Has #itemName:', checkoutHtml.includes('id="itemName"'));
console.log('Classes on checkout-not-have-container-bg-white:');
const m2 = checkoutHtml.match(/<div[^>]*class="[^"]*checkout-not-have-container-bg-white[^"]*"[^>]*>/g);
console.log(m2);

