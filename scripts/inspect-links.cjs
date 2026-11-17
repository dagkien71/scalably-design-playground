const fs = require('fs');
const path = require('path');

const homePath = path.join(__dirname, '..', 'src', 'components', 'LiveOriginalHome.tsx');
if (fs.existsSync(homePath)) {
  const content = fs.readFileSync(homePath, 'utf8');
  const links = content.match(/href="([^"]*)"/g) || [];
  console.log('--- LINKS IN LiveOriginalHome ---');
  console.log([...new Set(links)]);
}

const commPath = path.join(__dirname, '..', 'src', 'cloned-pages', 'auth-community-147.html');
if (fs.existsSync(commPath)) {
  const content = fs.readFileSync(commPath, 'utf8');
  const links = content.match(/href="([^"]*)"/g) || [];
  console.log('--- LINKS IN auth-community-147 ---');
  console.log([...new Set(links)].slice(0, 30));
}

