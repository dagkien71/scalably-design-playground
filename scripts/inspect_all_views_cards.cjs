const fs = require('fs');
const path = require('path');

function searchCode(dir, pattern) {
  let results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!['node_modules', '.next', '.git'].includes(entry.name)) {
        results = results.concat(searchCode(fullPath, pattern));
      }
    } else if (entry.isFile() && (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts'))) {
      const content = fs.readFileSync(fullPath, 'utf8');
      const lines = content.split('\n');
      lines.forEach((line, idx) => {
        if (pattern.test(line)) {
          results.push({ file: path.relative(dir, fullPath), line: idx + 1, text: line.trim() });
        }
      });
    }
  }
  return results;
}

const srcDir = 'C:/Users/admin/GitHub/scalably/scalably-membership-web/src';

console.log('=== 1. Checking isMobile in card lists ===');
const isMobileMatches = searchCode(srcDir, /isMobile.*(\?|&&).*(\d+|grid|cols|Card|Item)/i);
isMobileMatches.forEach(m => console.log(`${m.file}:${m.line} ${m.text}`));

console.log('\n=== 2. Checking grid-cols in Shop / Store / Items / Membership ===');
const gridMatches = searchCode(srcDir, /grid.*grid-cols-(1|2).*gap/);
gridMatches.forEach(m => {
  if (m.file.includes('community') || m.file.includes('project') || m.file.includes('shop') || m.file.includes('profile') || m.file.includes('wallet') || m.file.includes('review')) {
    console.log(`${m.file}:${m.line} ${m.text}`);
  }
});

