const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const cards = html.split('<div class="card-hole-mask');
console.log('--- CARD 1 SVGS ---');
const c1 = cards[1];
const c1Svg = c1.match(/<div class="absolute left-0 right-0 top-0[\s\S]*?<\/div><\/div><\/div>/);
if (c1Svg) {
  console.log(c1Svg[0]);
}

console.log('--- CARD 2 SVGS ---');
const c2 = cards[2];
const c2Svg = c2.match(/<div class="absolute left-0 right-0 top-0[\s\S]*?<\/div><\/div><\/div>/);
if (c2Svg) {
  console.log(c2Svg[0]);
}

