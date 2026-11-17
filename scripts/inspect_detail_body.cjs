const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-card-detail.html', 'utf8');

// Find the content inside the right area (next to sidebar)
const sidebarIdx = html.indexOf('id="sidebar"');
console.log('Sidebar element:');
console.log(html.substring(sidebarIdx, sidebarIdx + 1500));

