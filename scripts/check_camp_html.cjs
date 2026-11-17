const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-campaigns.html', 'utf8');
console.log('Campaigns length:', html.length);
console.log('Includes Review:', html.includes('Review'));
console.log('Includes id="sidebar":', html.includes('id="sidebar"'));

