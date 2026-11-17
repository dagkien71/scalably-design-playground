const fs = require('fs');

const f = 'C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-campaign-mgmt.html';
const html = fs.readFileSync(f, 'utf8');

const cfRegex = /crowdfunding\/[0-9]+/g;
const matches = html.match(cfRegex);
console.log('Crowdfunding matches in campaign-mgmt:', matches);

// Also check in auth-community-147.html
const f2 = 'C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html';
const html2 = fs.readFileSync(f2, 'utf8');
const matches2 = html2.match(cfRegex);
console.log('Crowdfunding matches in community-147:', matches2);

