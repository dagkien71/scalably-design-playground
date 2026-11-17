const fs = require('fs');
const s = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_394_live_membership.html', 'utf8');

const idx = s.indexOf('>More</button>');
console.log('--- Context around >More</button> in live crawled HTML ---');
console.log(s.substring(idx - 600, idx + 400));

