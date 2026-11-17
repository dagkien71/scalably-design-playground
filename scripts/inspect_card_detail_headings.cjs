const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-card-detail.html', 'utf8');

console.log('Total length:', html.length);
// Find main content area or modals
console.log('Contains dialog/modal:', html.includes('dialog') || html.includes('modal') || html.includes('drawer'));
// Find headings
const h1s = html.match(/<h[1-4][^>]*>([^<]+)<\/h[1-4]>/g);
console.log('Headings found:', h1s);

