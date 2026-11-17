const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-card-detail.html', 'utf8');

const tIdx = html.indexOf('xl:w-[calc(60%)]');
console.log('--- HTML 4000 chars before xl:w-[calc(60%)] ---');
console.log(html.substring(Math.max(0, tIdx - 4000), tIdx - 2500));

