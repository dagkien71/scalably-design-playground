const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-about-us.html', 'utf8');

const h1s = html.match(/<h[1-4][^>]*>([^<]+)<\/h[1-4]>/g);
console.log('Headings in about-us:', h1s);

