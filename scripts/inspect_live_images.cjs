const fs = require('fs');
const s = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_394_live_membership.html', 'utf8');

const imgMatches = s.match(/<img[^>]+>/g) || [];
console.log('Total img tags:', imgMatches.length);
imgMatches.slice(0, 10).forEach((img, i) => {
  console.log(`Img ${i}:`, img.substring(0, 200));
});

