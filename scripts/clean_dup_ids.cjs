const fs = require('fs');
let html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

html = html.replace('data-tab-id="community-tab-products" id="community-tab-products"', 'data-tab-id="community-tab-products"');
html = html.replace('data-tab-id="community-tab-about" id="community-tab-about"', 'data-tab-id="community-tab-about"');
html = html.replace('data-tab-id="community-tab-store" id="community-tab-store"', 'data-tab-id="community-tab-store"');

fs.writeFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', html, 'utf8');
console.log('Cleaned duplicate IDs in auth-community-147.html successfully.');

