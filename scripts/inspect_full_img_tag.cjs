const fs = require('fs');
const s = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project-detail.html', 'utf8');

const idx = s.indexOf('alt="Pass Image"');
const endIdx = s.indexOf('>', idx);
console.log(s.substring(idx, endIdx + 1));

