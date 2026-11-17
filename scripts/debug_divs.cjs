const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_live.html', 'utf8');

const pPt3 = html.indexOf('<div class="pt-3">');
const pEnd = html.indexOf('<div id="scalably-mobile-bottom-menu"');

console.log('--- Before pEnd ---');
console.log(html.substring(pEnd - 400, pEnd));

