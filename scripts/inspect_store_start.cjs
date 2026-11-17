const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const storeIdx = html.indexOf('id="community-tab-store"');
console.log('Store index:', storeIdx);
console.log(html.substring(storeIdx, storeIdx + 1500));

