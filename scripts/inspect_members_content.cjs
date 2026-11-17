const fs = require('fs');
const p = 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_394_live_members.html';
const s = fs.readFileSync(p, 'utf8');
const pPt3 = s.indexOf('<div class="pt-3">');
const pEnd = s.indexOf('<div id="scalably-mobile-bottom-menu"');
const inner = s.substring(pPt3, pEnd);

console.log('Members inner length:', inner.length);
const tableIdx = inner.indexOf('<table');
if (tableIdx !== -1) {
  console.log('Members Table found:');
  console.log(inner.substring(tableIdx, tableIdx + 600));
} else {
  console.log('No table, checking cards:');
  console.log(inner.substring(inner.indexOf('grid'), inner.indexOf('grid') + 600));
}

