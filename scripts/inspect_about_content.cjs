const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const start = html.indexOf('<div id="community-tab-about"');
const end = html.indexOf('<div id="community-tab-store"');
console.log('community-tab-about length:', end - start);
const content = html.substring(start, end);
// remove the giant style tag to see the HTML
const noStyle = content.replace(/<style[\s\S]*?<\/style>/, '<style>...</style>');
console.log(noStyle);

