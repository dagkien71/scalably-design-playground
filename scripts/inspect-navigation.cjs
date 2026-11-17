const fs = require('fs');
const path = require('path');

const commPath = path.join(__dirname, '..', 'src', 'cloned-pages', 'auth-community-147.html');
const content = fs.readFileSync(commPath, 'utf8');

// Find all sidebar items and tabs
const sidebarItems = content.match(/<span class="[^"]*sidebar-item[^"]*"[^>]*>.*?<\/span>/gs) || [];
console.log('Sidebar items found:', sidebarItems.length);
if (sidebarItems.length > 0) {
  console.log('Sample item 0:', sidebarItems[0].slice(0, 300));
}

// Find tabs in header/subnav
const tabs = content.match(/<button[^>]*>.*?<\/button>/gs) || [];
console.log('Buttons found:', tabs.length);
const sampleButtons = tabs.filter(b => b.includes('Shop') || b.includes('Member Card') || b.includes('About') || b.includes('Campaign') || b.includes('Review') || b.includes('Dashboard'));
console.log('Target navigation buttons:');
sampleButtons.forEach((b, i) => console.log(i, b.slice(0, 150)));

