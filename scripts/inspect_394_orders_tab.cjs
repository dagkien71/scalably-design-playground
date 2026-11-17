const fs = require('fs');

const p = 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_394_live_orders.html';
const s = fs.readFileSync(p, 'utf8');

const pPt3 = s.indexOf('<div class="pt-3">');
const pEnd = s.indexOf('<div id="scalably-mobile-bottom-menu"');
const inner = s.substring(pPt3, pEnd);

console.log('Orders inner length:', inner.length);
const titles = [];
const re = /title="([^"]+)"/g;
let m;
while ((m = re.exec(inner)) !== null) {
  if (m[1].length > 2 && !titles.includes(m[1])) titles.push(m[1]);
}
console.log('Titles found in live orders tab:', titles);

