const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const storeIdx = html.indexOf('id="community-tab-store"');
const storeHtml = html.substring(storeIdx);

const cards = [...storeHtml.matchAll(/title="([^"]+)"/g)].map(m => m[1]);
console.log('Titles in store:', cards);

