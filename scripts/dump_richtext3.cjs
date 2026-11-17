const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/real_live_click_about_us.html', 'utf8');

const idx = html.indexOf('</style>', 893720);
console.log('After </style> in richtext container:');
console.log(html.substring(idx + 8, idx + 4000));

