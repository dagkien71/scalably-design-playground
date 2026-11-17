const fs = require('fs');
const s = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project-detail.html', 'utf8');

const idx = s.indexOf('alt="Pass Image"');
console.log(s.substring(idx - 50, idx + 600));

