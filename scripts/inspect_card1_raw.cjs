const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const cards = html.split('<div class="card-hole-mask');
console.log('--- CARD 1 START (2000 chars) ---');
console.log(cards[1].substring(0, 2000));
console.log('--- CARD 1 END (2000 chars before next card) ---');
console.log(cards[1].substring(cards[1].length - 2000));

