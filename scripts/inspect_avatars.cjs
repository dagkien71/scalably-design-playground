const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

// Find sidebar logos or avatars
const items = [];
const imgMatches = html.matchAll(/<img[^>]+alt="([^"]+)"[^>]*>/g);
for (const m of imgMatches) {
  items.push(m[1]);
}
console.log('Images with alt tags:', Array.from(new Set(items)));

