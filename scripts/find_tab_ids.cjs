const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const regex = /id="(community-tab-[^"]*)"/g;
let m;
while ((m = regex.exec(html)) !== null) {
  const line = html.substring(Math.max(0, m.index - 50), Math.min(html.length, m.index + 100));
  console.log(`Index ${m.index}: ID = ${m[1]}`);
  console.log('Snippet:', line.replace(/\n/g, ' '));
}

