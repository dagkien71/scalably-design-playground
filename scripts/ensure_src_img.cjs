const fs = require('fs');
const path = require('path');

const dir = 'C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

for (const f of files) {
  const full = path.join(dir, f);
  let html = fs.readFileSync(full, 'utf8');

  // If img has srcset="http..." but missing src or src is empty
  html = html.replace(/<img([^>]+)srcset="(https?:\/\/[^"\s]+)[^"]*"([^>]*)>/g, (match, before, srcUrl, after) => {
    if (!before.includes('src=') && !after.includes('src=')) {
      return `<img${before}src="${srcUrl}" srcset="${srcUrl}"${after}>`;
    } else if (before.includes('src=""') || after.includes('src=""')) {
      return `<img${before.replace('src=""', `src="${srcUrl}"`)}srcset="${srcUrl}"${after.replace('src=""', `src="${srcUrl}"`)}>`;
    }
    return match;
  });

  fs.writeFileSync(full, html, 'utf8');
}
console.log('Ensured src attribute on all images!');

