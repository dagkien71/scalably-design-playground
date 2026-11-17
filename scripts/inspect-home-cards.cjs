const fs = require('fs');
const path = require('path');

const homePath = path.join(__dirname, '..', 'src', 'components', 'LiveOriginalHome.tsx');
const content = fs.readFileSync(homePath, 'utf8');

const antIdx = content.indexOf('Ant Community');
console.log('Ant Community card HTML:');
console.log(content.substring(antIdx - 300, antIdx + 300));

