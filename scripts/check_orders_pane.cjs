const fs = require('fs');

const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project-detail.html', 'utf8');

const p = html.indexOf('tab-content-orders');
console.log('tab-content-orders at:', p);
if (p !== -1) {
  console.log(html.substring(p, p + 500));
}

