const fs = require('fs');
const path = require('path');

const file = 'C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-card-detail.html';
const html = fs.readFileSync(file, 'utf8');

console.log('--- Links in Card Detail ---');
const hrefRegex = /href="([^"]+)"/g;
let match;
while ((match = hrefRegex.exec(html)) !== null) {
  console.log('  ', match[1]);
}

console.log('--- Buttons in Card Detail ---');
const btnRegex = /<button[^>]*>([^<]{2,40})<\/button>/g;
while ((match = btnRegex.exec(html)) !== null) {
  console.log('  Button:', match[1].trim());
}

