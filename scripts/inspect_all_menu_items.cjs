const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const regex = /<p[^>]+class="[^"]*cursor-pointer[^"]*"[^>]*>([\s\S]*?)<\/p>/g;
let m;
while ((m = regex.exec(html)) !== null) {
  const text = m[1].replace(/<[^>]+>/g, '').trim();
  console.log('Menu item:', text);
}

