const fs = require('fs');

const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const regex = /<a[^>]+href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g;
let match;
const links = [];
while ((match = regex.exec(html)) !== null) {
  const href = match[1];
  const text = match[2].replace(/<[^>]+>/g, '').trim();
  if (text) {
    links.push({ href, text });
  }
}

console.log('Total links found:', links.length);
console.log(JSON.stringify(links.slice(0, 35), null, 2));

