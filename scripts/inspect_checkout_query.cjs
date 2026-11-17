const fs = require('fs');

const src = fs.readFileSync('C:/Users/admin/GitHub/scalably/scalably-membership-web/src/modules/detail-nft/membership-and-gift/index.tsx', 'utf8');

const lines = src.split('\n');
console.log(lines.slice(385, 450).join('\n'));

