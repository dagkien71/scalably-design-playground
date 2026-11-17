const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const startIdx = html.indexOf('3xl:grid-cols-5');
if (startIdx !== -1) {
  console.log(html.substring(startIdx, startIdx + 1500));
}

