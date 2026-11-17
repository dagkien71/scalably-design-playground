const fs = require('fs');
const commHtml = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const startMarker = 'Member Card  Store</p></div></div></div></div><div>';
const startIdx = commHtml.indexOf(startMarker) + startMarker.length;

const cardIdx = commHtml.indexOf('Coffee Lover Pass 03');
console.log('cardIdx:', cardIdx);
console.log(commHtml.substring(cardIdx - 500, cardIdx));

