const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

// Search for settings gear icon HTML or classes in the sidebar
const sidebarSection = html.slice(html.indexOf('transition-all delay-100 hidden lg:block group'), html.indexOf('id="sidebar"'));
console.log('Sidebar length:', sidebarSection.length);

const lines = sidebarSection.split('\n');
console.log('Sidebar section lines:', lines.length);

// Let's find matches with "Shop", "Campaign", "Review", "settings", "svg"
const regex = /<svg[^>]*>[\s\S]*?<\/svg>/g;
let m;
let count = 0;
while ((m = regex.exec(sidebarSection)) !== null && count < 10) {
  console.log(`SVG ${count++}:`, m[0].slice(0, 100));
}

