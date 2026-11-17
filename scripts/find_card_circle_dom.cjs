const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-my-rewards.html', 'utf8');

// Find all elements containing rounded-full or w- or h- near the top of the card
const idx = html.indexOf('card-hole-mask');
const cardHtml = html.substring(idx, idx + 4000);

console.log('--- CARD HTML FIRST 2500 CHARS ---');
console.log(cardHtml.substring(0, 2500));

