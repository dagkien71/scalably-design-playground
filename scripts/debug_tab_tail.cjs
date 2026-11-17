const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_live.html', 'utf8');

const pPt3 = html.indexOf('<div class="pt-3">');
const pContentAfterTab = html.indexOf('</div></div></div></div>', pPt3) + '</div></div></div></div>'.length;
const pEnd = html.indexOf('<div id="scalably-mobile-bottom-menu"');

const tabContent = html.substring(pContentAfterTab, pEnd);
console.log('Tab content ends with:');
console.log(tabContent.substring(tabContent.length - 150));

