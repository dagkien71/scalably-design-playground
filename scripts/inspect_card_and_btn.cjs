const fs = require('fs');

const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const passIdx = html.indexOf('Coffee Lover Pass 09');
console.log('passIdx:', passIdx);
const cardStart = html.lastIndexOf('<div class="h-full">', passIdx);
console.log('cardStart:', cardStart);
console.log(html.substring(cardStart, passIdx));
