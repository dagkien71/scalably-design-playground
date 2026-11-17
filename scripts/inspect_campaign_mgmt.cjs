const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-campaign-mgmt.html', 'utf8');

const h1s = html.match(/<h[1-4][^>]*>([^<]+)<\/h[1-4]>/g);
console.log('Headings in campaign management:', h1s);

const texts = html.match(/>([^<]{4,40})<\//g) || [];
console.log('Sample texts in campaign-mgmt:', texts.map(t => t.replace(/[><\/]/g, '').trim()).slice(0, 30));

