const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_live.html', 'utf8');

const pPt3 = html.indexOf('<div class="pt-3">');
const pContentAfterTab = html.indexOf('</div></div></div></div>', pPt3) + '</div></div></div></div>'.length;
const pEnd = html.indexOf('<div id="scalably-mobile-bottom-menu"');

const tabContent = html.substring(pContentAfterTab, pEnd);

// Count opened divs vs closed divs in tabContent
let openCount = 0;
let closeCount = 0;
const divRegex = /<\/?div\b[^>]*>/g;
let match;
while ((match = divRegex.exec(tabContent)) !== null) {
  if (match[0].startsWith('</div')) closeCount++;
  else if (!match[0].endsWith('/>')) openCount++;
}

console.log('Opened divs:', openCount, 'Closed divs:', closeCount, 'Difference (excess closing):', closeCount - openCount);

