const fs = require('fs');
const path = require('path');

function searchDir(dir) {
  const files = fs.readdirSync(dir);
  for (const f of files) {
    if (f === 'node_modules' || f === '.next' || f === '.git') continue;
    const full = path.join(dir, f);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) searchDir(full);
    else if (f.endsWith('.css') || f.endsWith('.scss') || f.endsWith('.js') || f.endsWith('.ts')) {
      const content = fs.readFileSync(full, 'utf8');
      if (content.includes('base-black-10') && (content.includes(':') || content.includes('#') || content.includes('rgba'))) {
        console.log('Found in', full);
        const lines = content.split('\n');
        lines.forEach((l, i) => {
          if (l.includes('base-black-10')) console.log(`  L${i+1}: ${l.trim()}`);
        });
      }
    }
  }
}

searchDir('C:/Users/admin/GitHub/scalably/scalably-membership-web');

