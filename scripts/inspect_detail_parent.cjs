const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-card-detail.html', 'utf8');

const tIdx = html.indexOf('xl:w-[calc(60%)]');
console.log('--- Context before right column (1200 chars) ---');
console.log(html.substring(Math.max(0, tIdx - 1200), tIdx + 100));

