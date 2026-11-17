const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-card-detail.html', 'utf8');

const contentHtml = html.slice(html.indexOf('id="sidebar"'));
const btn0Idx = contentHtml.indexOf('class="relative h-10 w-10 min-w-[40px]');
console.log(contentHtml.slice(btn0Idx, btn0Idx + 600));

