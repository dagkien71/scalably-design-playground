const fs = require('fs');
const path = require('path');

function search(dir, pattern) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory() && !['node_modules', '.next', '.git'].includes(entry.name)) {
      search(full, pattern);
    } else if (entry.isFile() && (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts'))) {
      const content = fs.readFileSync(full, 'utf8');
      if (pattern.test(content)) {
        console.log(full);
      }
    }
  }
}

search('C:/Users/admin/GitHub/scalably/scalably-membership-web/src', /memberCardContainer/);

