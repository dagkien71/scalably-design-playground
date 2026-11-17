const fs = require('fs');
const path = require('path');

function searchFiles(dir, filterRegex) {
  let results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== 'node_modules' && entry.name !== '.next' && entry.name !== '.git') {
        results = results.concat(searchFiles(fullPath, filterRegex));
      }
    } else if (entry.isFile() && (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts') || entry.name.endsWith('.jsx'))) {
      const content = fs.readFileSync(fullPath, 'utf8');
      if (filterRegex.test(content)) {
        results.push({ fullPath, content });
      }
    }
  }
  return results;
}

const baseDir = 'C:/Users/admin/GitHub/scalably/scalably-membership-web/src';
console.log('Searching in:', baseDir);

// 1. Check grid-cols in modules & pages
const matches = searchFiles(baseDir, /grid-cols/);
console.log('Files with grid-cols:', matches.length);

for (const m of matches) {
  const lines = m.content.split('\n');
  lines.forEach((line, i) => {
    if (line.includes('grid-cols') && (line.includes('sm:') || line.includes('md:') || line.includes('item') || line.includes('Card') || line.includes('product') || line.includes('pass') || line.includes('member'))) {
      const rel = path.relative(baseDir, m.fullPath);
      console.log(`${rel}:${i + 1}: ${line.trim()}`);
    }
  });
}

