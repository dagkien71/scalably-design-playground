const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-checkout.html', 'utf8');

const contentHtml = html.slice(html.indexOf('id="sidebar"'));
const idx = contentHtml.indexOf('I have read and agreed');
console.log(contentHtml.slice(idx - 200, idx + 400));

