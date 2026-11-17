const fs = require('fs');
const path = require('path');

const dir = 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa';
const itemsHtml = fs.readFileSync(path.join(dir, 'real_live_items_tab_loaded.html'), 'utf8');
const storeHtml = fs.readFileSync(path.join(dir, 'real_live_community_147_memberCardStore.html'), 'utf8');
const aboutHtml = fs.readFileSync(path.join(dir, 'real_live_click_about_us.html'), 'utf8');

function findTabContainer(html, name) {
  const tabIdx = html.indexOf('About Us</p>');
  if (tabIdx === -1) return `${name}: tab not found`;
  // look at following 1000 chars
  return `${name}:\n` + html.substring(tabIdx - 100, tabIdx + 800);
}

console.log(findTabContainer(itemsHtml, 'ITEMS'));
console.log('---------------------------------');
console.log(findTabContainer(storeHtml, 'STORE'));
console.log('---------------------------------');
console.log(findTabContainer(aboutHtml, 'ABOUT'));

