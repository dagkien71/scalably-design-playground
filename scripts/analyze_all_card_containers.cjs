const fs = require('fs');
const path = require('path');

function searchAll(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory() && !['node_modules', '.next', '.git'].includes(entry.name)) {
      searchAll(full);
    } else if (entry.isFile() && (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts'))) {
      const content = fs.readFileSync(full, 'utf8');
      const lines = content.split('\n');
      lines.forEach((line, i) => {
        // Look for card containers, list containers, item containers
        if (line.includes('grid') && line.includes('cols') && (
          line.includes('Card') || line.includes('Item') || line.includes('product') ||
          line.includes('pass') || line.includes('member') || line.includes('campaign') ||
          line.includes('voucher') || line.includes('gift') || line.includes('reward') ||
          line.includes('project') || line.includes('gap')
        )) {
          const rel = path.relative('C:/Users/admin/GitHub/scalably/scalably-membership-web/src', full);
          console.log(`[${rel}:${i+1}] ${line.trim()}`);
        }
      });
    }
  }
}

searchAll('C:/Users/admin/GitHub/scalably/scalably-membership-web/src');

