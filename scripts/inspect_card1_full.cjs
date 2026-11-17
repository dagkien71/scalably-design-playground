const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const card1Start = html.indexOf('title="Coffee Lover Pass 03"');
const card2Start = html.indexOf('title="AT MEM LIFECYCLE ncgmx"');

console.log('--- CARD 1 FULL HTML ---');
console.log(html.substring(card1Start - 2000, card2Start - 1000));

