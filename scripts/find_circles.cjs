const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const regex = /<circle[^>]*>/g;
let m;
const set = new Set();
while ((m = regex.exec(html)) !== null) {
  set.add(m[0]);
}
console.log('All unique circle tags:');
for (const s of set) {
  console.log(s);
}

