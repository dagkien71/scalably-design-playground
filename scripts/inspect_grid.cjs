const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const idx = html.indexOf('title="Coffee Lover Pass 03"');
const gridStart = html.lastIndexOf('<div class="grid', idx);
console.log('Grid start:', gridStart);
console.log(html.substring(gridStart, gridStart + 300));
