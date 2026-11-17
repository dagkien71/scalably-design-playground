const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const idx = html.indexOf('id="community-tab-about"');
console.log('community-tab-about in auth-community-147.html at:', idx);
console.log(html.substring(idx, idx + 4000));

