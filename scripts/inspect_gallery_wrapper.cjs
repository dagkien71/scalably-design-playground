const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-card-detail.html', 'utf8');

const gIdx = html.indexOf('gallery-wrapper');
if (gIdx !== -1) {
  console.log(html.substring(gIdx, gIdx + 800));
}

