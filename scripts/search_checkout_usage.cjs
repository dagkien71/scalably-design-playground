const fs = require('fs');
const path = require('path');

function searchFiles(dir, keyword) {
  const files = fs.readdirSync(dir, { withFileTypes: true });
  for (const f of files) {
    const full = path.join(dir, f.name);
    if (f.isDirectory() && !f.name.includes('node_modules') && !f.name.includes('.git') && !f.name.includes('.next')) {
      searchFiles(full, keyword);
    } else if (f.isFile() && (f.name.endsWith('.tsx') || f.name.endsWith('.ts'))) {
      const content = fs.readFileSync(full, 'utf8');
      if (content.includes(keyword)) {
        console.log(`Found in: ${full}`);
        const lines = content.split('\n');
        lines.forEach((l, i) => {
          if (l.includes(keyword)) console.log(`  L${i + 1}: ${l.trim()}`);
        });
      }
    }
  }
}

searchFiles('C:/Users/admin/GitHub/scalably/scalably-membership-web/src/modules/community-detail', 'checkout');
searchFiles('C:/Users/admin/GitHub/scalably/scalably-membership-web/src/modules/card-detail', 'checkout');

