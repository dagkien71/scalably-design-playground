const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const sIdx = html.indexOf('lg:w-[340px]');
console.log('Sidebar top container:');
console.log(html.substring(sIdx, sIdx + 1200));

