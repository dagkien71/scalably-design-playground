const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project-detail.html', 'utf8');

const regex = /class="[^"]*text-white[^"]*"/g;
let m;
const matches = [];
while ((m = regex.exec(html)) !== null) {
  const start = Math.max(0, m.index - 80);
  const end = Math.min(html.length, m.index + m[0].length + 80);
  matches.push({ classAttr: m[0], context: html.substring(start, end).replace(/\s+/g, ' ') });
}

console.log('Total text-white matches:', matches.length);
matches.forEach((item, i) => console.log(`[${i}] ${item.classAttr} -> ${item.context}`));

