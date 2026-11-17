const fs = require('fs');
const s = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project-detail.html', 'utf8');

['tab-content-pass', 'tab-content-gift', 'tab-content-crowdfunding', 'tab-content-orders', 'tab-content-members'].forEach(tabId => {
  const idx = s.indexOf('id="' + tabId + '"');
  if (idx !== -1) {
    console.log('===', tabId, '===');
    console.log(s.substring(idx, idx + 400).replace(/\s+/g, ' '));
  }
});

