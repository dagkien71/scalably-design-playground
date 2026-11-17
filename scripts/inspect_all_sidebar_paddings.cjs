const fs = require('fs');
const path = require('path');

const dir = 'C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

const sidebarPaddings = [];
for (const f of files) {
  const content = fs.readFileSync(path.join(dir, f), 'utf8');
  const match = content.match(/id="sidebar"[^>]*class="([^"]*)"/);
  if (match) {
    sidebarPaddings.push({ file: f, cls: match[1] });
  }
}

console.log('Sidebar padding in cloned pages count:', sidebarPaddings.length);
console.log(sidebarPaddings.slice(0, 10));

