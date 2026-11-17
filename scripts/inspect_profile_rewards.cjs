const fs = require('fs');

const f1 = 'C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-cart.html';
const h1 = fs.readFileSync(f1, 'utf8').match(/<h[1-4][^>]*>([^<]+)<\/h[1-4]>/g);
console.log('Headings in cart:', h1);

const f2 = 'C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-profile.html';
const h2 = fs.readFileSync(f2, 'utf8').match(/<h[1-4][^>]*>([^<]+)<\/h[1-4]>/g);
console.log('Headings in profile:', h2);

const f3 = 'C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-my-rewards.html';
const h3 = fs.readFileSync(f3, 'utf8').match(/<h[1-4][^>]*>([^<]+)<\/h[1-4]>/g);
console.log('Headings in my-rewards:', h3);

