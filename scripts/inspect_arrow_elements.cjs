const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

// Find double-left-arrow
let pos = 0;
while ((pos = html.indexOf('double-left-arrow', pos)) !== -1) {
  console.log('--- Found double-left-arrow at', pos, '---');
  console.log(html.substring(Math.max(0, pos - 200), Math.min(html.length, pos + 300)));
  pos += 30;
}

