const fs = require('fs');
const s = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const idx = s.indexOf('Coffee Lover Pass 03');
console.log('--- BEFORE ---');
console.log(s.substring(Math.max(0, idx - 600), idx));
console.log('--- AFTER ---');
console.log(s.substring(idx, Math.min(s.length, idx + 1400)));

