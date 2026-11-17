const fs = require('fs');

const files = [
  'C:/Users/admin/GitHub/scalably/scalably-membership-web/src/modules/community-detail/items.tsx',
  'C:/Users/admin/GitHub/scalably/scalably-membership-web/src/modules/community-detail/membership.tsx',
  'C:/Users/admin/GitHub/scalably/scalably-membership-web/src/modules/project/index.tsx',
  'C:/Users/admin/GitHub/scalably/scalably-membership-web/src/modules/review/review-memberships/index.tsx',
  'C:/Users/admin/GitHub/scalably/scalably-membership-web/src/modules/review/review-items/index.tsx',
  'C:/Users/admin/GitHub/scalably/scalably-membership-web/src/pages/profile/[name]/index.tsx',
  'C:/Users/admin/GitHub/scalably/scalably-membership-web/src/pages/community/[communityId]/index.tsx'
];

for (const file of files) {
  if (fs.existsSync(file)) {
    console.log(`\n=== File: ${file} ===`);
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split('\n');
    lines.forEach((l, idx) => {
      if (l.includes('grid') && l.includes('cols')) {
        console.log(`  Line ${idx + 1}: ${l.trim()}`);
      }
    });
  } else {
    console.log(`File not found: ${file}`);
  }
}

