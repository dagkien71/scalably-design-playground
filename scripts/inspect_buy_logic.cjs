const fs = require('fs');

const src = fs.readFileSync('C:/Users/admin/GitHub/scalably/scalably-membership-web/src/modules/detail-nft/membership-and-gift/index.tsx', 'utf8');

const lines = src.split('\n');
lines.forEach((l, i) => {
  if (l.includes('checkout') || l.includes('router.push') || l.includes('handleBuy') || l.includes('handleGet')) {
    console.log(`L${i + 1}: ${l.trim()}`);
  }
});

