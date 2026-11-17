const fs = require('fs');

function extractTabBody(html) {
  // The tab content is everything inside the container after the tab navigation
  // TabItem ends with </div> right before the action bar or tab content
  const pTabItem = html.indexOf('<div class="pt-3">');
  const pEnd = html.indexOf('<div id="scalably-mobile-bottom-menu"');
  if (pTabItem !== -1 && pEnd !== -1) {
    // Find where the tab content begins after the tab buttons
    // The tab buttons end around `<div class="flex gap-3 justify-between items-center mb-4">` or `<div class="mt-4">` or `<table`
    return html.substring(pTabItem, pEnd);
  }
  return '';
}

const htmlPass = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_live.html', 'utf8');
const htmlGift = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_gift.html', 'utf8');
const htmlItems = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_items.html', 'utf8');
const htmlCrowd = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_crowdfunding.html', 'utf8');
const htmlOrders = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_orders.html', 'utf8');
const htmlMembers = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_members.html', 'utf8');

console.log('Extracting tab bodies...');
console.log('Pass len:', extractTabBody(htmlPass).length);
console.log('Gift len:', extractTabBody(htmlGift).length);
console.log('Items len:', extractTabBody(htmlItems).length);
console.log('Crowd len:', extractTabBody(htmlCrowd).length);
console.log('Orders len:', extractTabBody(htmlOrders).length);
console.log('Members len:', extractTabBody(htmlMembers).length);

