const fs = require('fs');
const p = 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_394_live_orders.html';
const s = fs.readFileSync(p, 'utf8');
const pPt3 = s.indexOf('<div class="pt-3">');
const pEnd = s.indexOf('<div id="scalably-mobile-bottom-menu"');
const inner = s.substring(pPt3, pEnd);

const tableIdx = inner.indexOf('<table');
if (tableIdx !== -1) {
  console.log('Table found:');
  console.log(inner.substring(tableIdx, tableIdx + 800));
} else {
  console.log('No table tag, checking for tbody or div:');
  console.log(inner.substring(0, 800));
}

