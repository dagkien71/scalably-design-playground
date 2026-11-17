const fs = require('fs');

const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_members.html', 'utf8');

const pMember = html.indexOf('Owner');
console.log('Owner at:', pMember);
if (pMember !== -1) {
  console.log(html.substring(pMember - 200, pMember + 800));
}

