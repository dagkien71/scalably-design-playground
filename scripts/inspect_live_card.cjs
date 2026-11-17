const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/real_live_community_147_default_store.html', 'utf8');

const idx = html.indexOf('title="Coffee Lover Pass 03"');
const cardStart = html.lastIndexOf('<div class="h-full">', idx);
const nextCard = html.indexOf('title="AT MEM LIFECYCLE ncgmx"');
console.log('=== LIVE HTML FOR COFFEE LOVER PASS 03 CARD ===');
console.log(html.substring(cardStart, nextCard));

