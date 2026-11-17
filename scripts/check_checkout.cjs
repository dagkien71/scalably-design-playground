const fs = require('fs');

const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-checkout.html', 'utf8');

console.log('Includes checkout-not-have-container-bg-white?', html.includes('checkout-not-have-container-bg-white'));
const matches = html.match(/class="[^"]*checkout-not-have-container-bg-white[^"]*"/g);
if (matches) {
  console.log('Found matches:', matches);
}

// Let's find Back button parent and Order Confirmation parent structure
const orderIdx = html.indexOf('Order Confirmation');
console.log('Context around Order Confirmation:');
console.log(html.slice(Math.max(0, orderIdx - 400), orderIdx + 100));

