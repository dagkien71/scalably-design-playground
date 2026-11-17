const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project.html', 'utf8');

const pContentStart = 41635;
// Find where the project cards end
const pLastCard = html.indexOf('Tokyo Arena Crowdfunding') !== -1 ? html.indexOf('Tokyo Arena Crowdfunding') : html.indexOf('Lumaris Coffee');
console.log('pLastCard:', pLastCard);
// Look forward for script or closing container
const pScript = html.indexOf('<script', pLastCard);
console.log('pScript:', pScript);
console.log('Around pScript:', html.substring(pScript - 200, pScript));
