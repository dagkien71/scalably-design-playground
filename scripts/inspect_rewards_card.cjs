const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-my-rewards.html', 'utf8');

const idx = html.indexOf('Get Now');
const start = html.lastIndexOf('<div class="relative flex flex-col', idx);
const end = html.indexOf('<div class="relative flex flex-col', idx);
console.log('--- CARD CONTAINER IN auth-my-rewards.html ---');
console.log(html.substring(start, idx + 400));

