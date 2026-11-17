const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_live.html', 'utf8');

const membersIdx = html.indexOf('>Members</p>');
console.log(html.substring(membersIdx, membersIdx + 400));

