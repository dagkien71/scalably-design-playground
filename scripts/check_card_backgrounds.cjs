const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const paneIdx = 1039054;
const storeHtml = html.substring(paneIdx);

const cards = [...storeHtml.matchAll(/style="aspect-ratio: 1000 \/ 1618; background: ([^"]*)"/g)];
cards.forEach((c, idx) => {
  console.log(`Card ${idx + 1} background:`, c[1]);
});

