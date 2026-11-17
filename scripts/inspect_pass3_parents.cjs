const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const pass3 = html.indexOf('title="Coffee Lover Pass 03"');
console.log(html.substring(pass3 - 500, pass3 + 500));

