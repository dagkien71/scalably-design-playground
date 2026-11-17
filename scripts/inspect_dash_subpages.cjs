const fs = require('fs');

const f1 = 'C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-dashboard-orders.html';
const h1 = fs.readFileSync(f1, 'utf8').match(/<h[1-4][^>]*>([^<]+)<\/h[1-4]>/g);
console.log('Headings in dashboard-orders:', h1);

const f2 = 'C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-dashboard-stats.html';
const h2 = fs.readFileSync(f2, 'utf8').match(/<h[1-4][^>]*>([^<]+)<\/h[1-4]>/g);
console.log('Headings in dashboard-stats:', h2);

