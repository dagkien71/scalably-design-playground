const fs = require('fs');
const src = fs.readFileSync('C:/Users/admin/GitHub/scalably/scalably-membership-web/src/modules/sidebar/index.tsx', 'utf8');

const lines = src.split('\n');
console.log(lines.slice(425, 470).join('\n'));

