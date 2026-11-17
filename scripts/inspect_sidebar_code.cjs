const fs = require('fs');
const src = fs.readFileSync('C:/Users/admin/GitHub/scalably/scalably-membership-web/src/modules/sidebar/index.tsx', 'utf8');

// Search for collapse / expand / wide / width
const lines = src.split('\n');
lines.forEach((line, i) => {
  if (line.includes('w-[340px]') || line.includes('w-[80px]') || line.includes('isCollapse') || line.includes('collapse') || line.includes('setCollapse')) {
    console.log(`L${i + 1}: ${line.trim()}`);
  }
});

