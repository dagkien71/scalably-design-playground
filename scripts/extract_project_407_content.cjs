const fs = require('fs');

const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_live.html', 'utf8');

// Find the GoBack button
const pGoBack = html.indexOf('Back');
console.log('pGoBack at:', pGoBack);

// Find where the project section starts
// In ModuleProjectItems:
// <div class="md:py-4 space-y-3 md:mt-5 relative">
const pModule = html.indexOf('<div class="md:py-4 space-y-3 md:mt-5 relative">');
console.log('pModule at:', pModule);

// Find where this container ends before footer/scripts
const pEnd = html.indexOf('<div id="scalably-mobile-bottom-menu"');
console.log('pEnd at:', pEnd);

if (pModule !== -1 && pEnd !== -1) {
  const content = html.substring(pModule - 500, pEnd);
  console.log('Found main project content, length:', content.length);
  fs.writeFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/scripts/project_407_content_snippet.html', content, 'utf8');
  console.log('Saved snippet to project_407_content_snippet.html');
}

