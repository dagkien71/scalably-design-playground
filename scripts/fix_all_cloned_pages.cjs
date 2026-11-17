const fs = require('fs');
const path = require('path');

const dir = 'C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

for (const file of files) {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  // 1. Fix relative /_next/ URLs in src, srcset, href, url()
  if (content.includes('/_next/')) {
    const original = content;
    content = content.replace(/(["'\s,(\\])\/_next\//g, '$1https://test-membership.scalably.com/_next/');
    if (content !== original) {
      changed = true;
      console.log(`[${file}] Fixed relative /_next/ URLs`);
    }
  }

  // 2. Fix button in button bug if present
  if (content.includes('<button class="itemCard')) {
    content = content.replace(/<button class="itemCard/g, '<div role="button" tabindex="0" class="itemCard');
    changed = true;
    console.log(`[${file}] Fixed button-in-button`);
  }

  if (changed) {
    fs.writeFileSync(filePath, content, 'utf8');
  }
}

console.log('All cloned pages updated!');

