const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const matches = html.match(/<div[^>]*class="[^"]*3xl:grid-cols-5[^"]*"[^>]*>/g);
console.log('Matches for 3xl:grid-cols-5:');
console.log(matches);

