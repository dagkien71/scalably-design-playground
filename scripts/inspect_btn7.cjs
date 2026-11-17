const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-card-detail.html', 'utf8');

const contentHtml = html.slice(html.indexOf('id="sidebar"'));
const idx = contentHtml.indexOf('class="font-semibold py-[13.5px]');
console.log(contentHtml.slice(idx - 50, idx + 600));

