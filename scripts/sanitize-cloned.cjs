const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'src', 'cloned-pages');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

for (const file of files) {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace Next.js image wrapper with plain public asset
  content = content.replace(/\/_next\/image\?url=%2Fassets%2F([^&"'\s>]+)(&[^"'\s>]+)?/g, '/assets/$1');
  
  // Replace encoded external image URLs
  content = content.replace(/\/_next\/image\?url=(https?%3A%2F%2F[^&"'\s>]+)(&[^"'\s>]+)?/g, (match, url) => {
    return decodeURIComponent(url);
  });

  fs.writeFileSync(filePath, content, 'utf8');
}
console.log('Sanitized all ' + files.length + ' HTML files!');
