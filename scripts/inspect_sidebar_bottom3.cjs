const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const bottomIdx = html.indexOf('block mx-auto px-6 mt-4');
if (bottomIdx !== -1) {
  console.log(html.slice(bottomIdx, bottomIdx + 400));
}

