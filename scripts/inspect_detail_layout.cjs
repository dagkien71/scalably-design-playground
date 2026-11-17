const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-card-detail.html', 'utf8');

// Find the main card detail containers
const titleIdx = html.indexOf('Coffee Lover Pass 05');
console.log('--- Context around Coffee Lover Pass 05 ---');
console.log(html.substring(Math.max(0, titleIdx - 600), Math.min(html.length, titleIdx + 600)));

