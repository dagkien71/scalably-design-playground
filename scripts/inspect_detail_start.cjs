const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-card-detail.html', 'utf8');

const gIdx = html.indexOf('image-gallery');
console.log('--- HTML 1500 chars before image-gallery ---');
console.log(html.substring(Math.max(0, gIdx - 1500), gIdx));

