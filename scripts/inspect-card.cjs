const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'src', 'cloned-pages', 'auth-community-147.html');
const html = fs.readFileSync(filePath, 'utf8');

const idx = html.indexOf('Coffee Lover');
if (idx !== -1) {
  console.log(html.substring(idx + 2500, idx + 4500));
}
