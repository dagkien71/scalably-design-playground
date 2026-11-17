const fs = require('fs');

const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_live.html', 'utf8');

const pPt3 = html.indexOf('<div class="pt-3">');
const pContentAfterTab = html.indexOf('</div></div></div></div>', pPt3);
console.log('pContentAfterTab at:', pContentAfterTab);
console.log(html.substring(pContentAfterTab, pContentAfterTab + 500));
