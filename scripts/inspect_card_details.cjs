const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const idx = html.indexOf('Coffee Lover Pass 03');
console.log('Idx:', idx);

// Let's search backwards for the card wrapper
// In the card grid:
const gridIdx = html.indexOf('Get Now', idx);
console.log('Get Now idx:', gridIdx);

console.log('--- AROUND HOLE AND CARD HEADER ---');
const holeIdx = html.indexOf('holeBorderBlur', idx - 2000);
if (holeIdx !== -1) {
  console.log(html.substring(holeIdx - 200, holeIdx + 1500));
} else {
  console.log(html.substring(idx - 1500, idx));
}

console.log('--- AROUND GET NOW ---');
console.log(html.substring(gridIdx - 500, gridIdx + 500));

