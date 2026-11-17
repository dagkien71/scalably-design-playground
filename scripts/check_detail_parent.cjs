const fs = require('fs');
const detailHtml = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-card-detail.html', 'utf8');

const matches = detailHtml.match(/class="[^"]*checkout-not-have-container-bg-white[^"]*"/g);
console.log('Detail matches:', matches);
const idx = detailHtml.indexOf('checkout-not-have-container-bg-white');
console.log(detailHtml.slice(idx, idx + 200));

