const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const bottomIdx = html.indexOf('border-y border-base-gray-50');
if (bottomIdx !== -1) {
  console.log(html.slice(bottomIdx + 600, bottomIdx + 2000));
}

