const fs = require('fs');

const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_live.html', 'utf8');

const pModule = html.indexOf('<div class="md:py-4 space-y-3 md:mt-5 relative">');
// Find <button that contains Back right before pModule
let idx = pModule;
const pBack = html.lastIndexOf('Back', pModule);
console.log('pBack at:', pBack);
const pBackBtn = html.lastIndexOf('<button', pBack);
console.log('pBackBtn at:', pBackBtn);
console.log(html.substring(pBackBtn, pModule));
