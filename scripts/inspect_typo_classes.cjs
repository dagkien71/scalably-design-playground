const fs = require('fs');

const css = fs.readFileSync('C:/Users/admin/GitHub/scalably/scalably-membership-web/src/styles/globals.css', 'utf8');

const typoMatches = css.match(/\.(headline|title|body|label|caption|text|button)-[a-zA-Z0-9-]+\s*\{[^}]*\}/g) || [];
console.log('Typography classes in globals.css:');
typoMatches.slice(0, 30).forEach(m => console.log(m));

