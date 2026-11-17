const fs = require('fs');

const css = fs.readFileSync('C:/Users/admin/GitHub/scalably/scalably-membership-web/src/styles/globals.css', 'utf8');

const lines = css.split('\n');
console.log(lines.slice(614, 735).join('\n'));

