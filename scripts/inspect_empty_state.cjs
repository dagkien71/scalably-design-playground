const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project.html', 'utf8');

const emptyIdx = html.indexOf('empty');
console.log('emptyIdx:', emptyIdx);
if (emptyIdx !== -1) {
  console.log(html.slice(emptyIdx - 200, emptyIdx + 600));
}

