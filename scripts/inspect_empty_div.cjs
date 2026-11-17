const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project.html', 'utf8');

const emptyStart = html.indexOf('<div class="flex flex-col items-center text-center">');
console.log('emptyStart:', emptyStart);
if (emptyStart !== -1) {
  console.log(html.slice(emptyStart, emptyStart + 800));
  // Find where this div ends
  const nextDiv = html.indexOf('</div></div></div>', emptyStart);
  console.log('nextDiv:', nextDiv);
  console.log(html.slice(nextDiv - 200, nextDiv + 100));
}

