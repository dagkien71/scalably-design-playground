const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-card-detail.html', 'utf8');

let pos = 0;
while ((pos = html.indexOf('Coffee Lover Pass 05', pos)) !== -1) {
  console.log('Match at position', pos);
  console.log(html.substring(Math.max(0, pos - 100), Math.min(html.length, pos + 200)));
  pos += 21;
}

