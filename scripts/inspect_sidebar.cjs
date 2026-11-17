const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

// Find sidebar area
const sidebarIndex = html.indexOf('Orders History');
if (sidebarIndex !== -1) {
  console.log('--- Context around Orders History ---');
  console.log(html.substring(Math.max(0, sidebarIndex - 500), Math.min(html.length, sidebarIndex + 500)));
}

// Find Lumaris or Campaign
const campaignIndex = html.indexOf('Campaign');
if (campaignIndex !== -1) {
  console.log('\n--- Context around Campaign ---');
  console.log(html.substring(Math.max(0, campaignIndex - 300), Math.min(html.length, campaignIndex + 300)));
}

// Find cards or cards grid
const cardIndex = html.indexOf('aspect-');
if (cardIndex !== -1) {
  console.log('\n--- Context around aspect- ---');
  console.log(html.substring(Math.max(0, cardIndex - 200), Math.min(html.length, cardIndex + 300)));
}

