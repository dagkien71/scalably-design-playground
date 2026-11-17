const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

// Find grid container for cards
const gridIndex = html.indexOf('grid-cols');
console.log('--- grid-cols matches ---');
let pos = 0;
while ((pos = html.indexOf('grid', pos)) !== -1) {
  console.log(html.substring(pos, pos + 120));
  pos += 120;
}

