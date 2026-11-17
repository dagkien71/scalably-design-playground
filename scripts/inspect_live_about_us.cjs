const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/real_live_click_about_us.html', 'utf8');

// Find ASCENSION or the about us container
const idx = html.indexOf('ASCENSION');
console.log('Index of ASCENSION:', idx);
if (idx !== -1) {
  // Let's print 3000 chars around ASCENSION
  console.log('--- AROUND ASCENSION ---');
  console.log(html.substring(idx - 500, idx + 2500));
} else {
  // Search for the tab content in about us
  const tabIdx = html.indexOf('About Us');
  console.log('About Us tab index:', tabIdx);
  console.log(html.substring(tabIdx, tabIdx + 3000));
}

