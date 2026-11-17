const fs = require('fs');
const path = require('path');

const clonedPagesDir = 'C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages';
const files = fs.readdirSync(clonedPagesDir).filter(f => f.endsWith('.html'));

console.log('Checking cloned pages for grid classes and mobile responsiveness...\n');

files.forEach(file => {
  const fullPath = path.join(clonedPagesDir, file);
  const content = fs.readFileSync(fullPath, 'utf8');
  const lines = content.split('\n');

  lines.forEach((line, i) => {
    if (line.includes('grid-cols') && (line.includes('gap') || line.includes('item') || line.includes('Card') || line.includes('container') || line.includes('member'))) {
      const match = line.match(/class(?:Name)?="([^"]*grid-cols[^"]*)"/);
      if (match) {
        console.log(`[${file}:${i+1}] ${match[1]}`);
      }
    }
  });
});

