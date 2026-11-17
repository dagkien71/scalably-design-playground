const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'src', 'cloned-pages', 'auth-community-147.html');
const html = fs.readFileSync(filePath, 'utf8');

const matches = html.match(/grid-cols-[^\s"']+/g) || [];
console.log('Unique grid-cols classes in auth-community-147:', [...new Set(matches)]);

