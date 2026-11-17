const fs = require('fs');

const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-order-history.html', 'utf8');

console.log('Includes sidebar?', html.includes('sidebar'));
console.log('Includes pl-[?', html.match(/pl-\[[^\]]+\]/g));
console.log('Includes lg:pl-?', html.match(/lg:pl-\[[^\]]+\]/g));
console.log('Includes md:pl-?', html.match(/md:pl-\[[^\]]+\]/g));

const sidebarMatch = html.match(/id="sidebar"[^>]*class="([^"]*)"/);
if (sidebarMatch) {
  console.log('Sidebar class:', sidebarMatch[1]);
}

const leftColMatch = html.match(/class="[^"]*transition-all hidden lg:block group[^"]*"/);
if (leftColMatch) {
  console.log('Sidebar nav container:', leftColMatch[0]);
}

