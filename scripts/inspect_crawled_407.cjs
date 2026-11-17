const fs = require('fs');

const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_live.html', 'utf8');

const pNoPasses = html.indexOf('No passes');
console.log('pNoPasses at:', pNoPasses);

const pTabs = html.indexOf('Pass');
console.log('pTabs at:', pTabs);

if (pNoPasses !== -1) {
  console.log('Around No passes:');
  console.log(html.substring(pNoPasses - 1500, pNoPasses + 500));
}
