const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const paneIdx = 1039054;
const storeHtml = html.substring(paneIdx);

const cards = [...storeHtml.matchAll(/title="([^"]+)"/g)].map(m => m[1]);
console.log('Cards in order in store pane:', cards);

