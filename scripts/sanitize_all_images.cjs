const fs = require('fs');
const path = require('path');

const dir = 'C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

function sanitizeHtml(html) {
  // 1. Replace Next.js encoded S3 images
  let res = html.replace(/\/_next\/image\?url=(https?%3A%2F%2F[^&"'\s>]+)(&[^"'\s>]+)?/g, (match, url) => {
    return decodeURIComponent(url);
  });

  // 2. Replace Next.js public assets
  res = res.replace(/\/_next\/image\?url=%2Fassets%2F([^&"'\s>]+)(&[^"'\s>]+)?/g, '/assets/$1');
  res = res.replace(/\/_next\/image\?url=%2F_next%2Fstatic%2Fmedia%2F([^&"'\s>]+)(&[^"'\s>]+)?/g, 'https://test-membership.scalably.com/_next/static/media/$1');

  // 3. Fix any srcset with /_next/image
  res = res.replace(/srcset="[^"]*\/_next\/image\?url=([^"&]+)[^"]*"/g, (match, url) => {
    const decoded = decodeURIComponent(url);
    if (decoded.startsWith('http')) return `src="${decoded}"`;
    return match;
  });

  return res;
}

for (const f of files) {
  const full = path.join(dir, f);
  const orig = fs.readFileSync(full, 'utf8');
  const sanitized = sanitizeHtml(orig);
  if (sanitized !== orig) {
    fs.writeFileSync(full, sanitized, 'utf8');
    console.log(`Updated images in: ${f}`);
  }
}

