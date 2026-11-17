const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const paneIdx = 1039054;
console.log('--- STORE PANE START ---');
console.log(html.substring(paneIdx, paneIdx + 2000));

