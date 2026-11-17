const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const sidebarSection = html.slice(html.indexOf('transition-all delay-100 hidden lg:block group'), html.indexOf('id="sidebar"'));

const gearIdx = sidebarSection.indexOf('fill="#4A4A4A"');
if (gearIdx !== -1) {
  console.log(sidebarSection.slice(gearIdx - 200, gearIdx + 300));
}

