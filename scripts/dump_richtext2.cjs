const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/real_live_click_about_us.html', 'utf8');

const idx = html.indexOf('class="relative richtext-content-container"');
// Find the end of this container by searching for next major section or closing tags
const nextSection = html.indexOf('id="__NEXT_DATA__"', idx);
console.log('Distance to NEXT_DATA:', nextSection - idx);

const richtextHtml = html.substring(idx, idx + 20000);
console.log('--- RICHTEXT HTML (first 20000 chars) ---');
console.log(richtextHtml);

