const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const idx1 = html.indexOf('title="Coffee Lover Pass 03"');
const idxEnd = html.indexOf('AT FREE PASS yj8kn');

console.log('idx1:', idx1, 'idxEnd:', idxEnd);
// Let's find the card container for Coffee Lover Pass 03
// Walk backwards to find the start of this card
const cardStart = html.lastIndexOf('<div class="h-full">', idx1);
console.log('Card 1 start:', cardStart);

// Let's print from cardStart for 2000 chars
console.log(html.substring(cardStart, cardStart + 2500));

