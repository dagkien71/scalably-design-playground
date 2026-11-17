const fs = require('fs');
const path = require('path');

const dir = 'C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

for (const f of files) {
  const full = path.join(dir, f);
  let html = fs.readFileSync(full, 'utf8');
  if (html.includes('https://test-membership.scalably.comhttps:')) {
    console.log(`Found double prefix in: ${f}`);
    html = html.replaceAll('https://test-membership.scalably.comhttps:', 'https:');
    fs.writeFileSync(full, html, 'utf8');
    console.log(`Fixed double prefix in: ${f}`);
  }
}

