const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-card-detail.html', 'utf8');

const idx = html.indexOf('Coffee Lover Pass 05');
if (idx !== -1) {
  console.log(html.substring(Math.max(0, idx - 400), Math.min(html.length, idx + 1000)));
}

