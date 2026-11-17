const fs = require('fs');
const p = 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_394_live_members.html';
const s = fs.readFileSync(p, 'utf8');
const pPt3 = s.indexOf('<div class="pt-3">');
const pContentAfterTab = s.indexOf('</div></div></div></div>', pPt3) + '</div></div></div></div>'.length;
const pEnd = s.indexOf('<div id="scalably-mobile-bottom-menu"');
const chunk = s.substring(pContentAfterTab, pEnd);

console.log('Members tab content length:', chunk.length);
console.log(chunk.substring(0, 1000));

