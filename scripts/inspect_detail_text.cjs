const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-card-detail.html', 'utf8');

const texts = html.match(/>([^<]{3,50})<\//g) || [];
console.log('Sample texts in auth-card-detail:');
const unique = Array.from(new Set(texts.map(t => t.replace(/[><\/]/g, '').trim()))).filter(t => t.length > 2);
console.log(unique.slice(0, 40));

