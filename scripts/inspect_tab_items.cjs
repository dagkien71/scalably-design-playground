const fs = require('fs');

const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_items.html', 'utf8');

const p = html.indexOf('addItem');
console.log('addItem at:', p);
console.log(html.substring(p - 300, p + 800));
