const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/real_live_click_about_us.html', 'utf8');

// Find tab bar: Product List About Us Member Card Store
const idx = html.indexOf('About Us</p>');
console.log('About Us tab p index:', idx);
if (idx !== -1) {
  console.log(html.substring(idx, idx + 4000));
}

