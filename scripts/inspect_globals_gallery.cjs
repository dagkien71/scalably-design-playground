const fs = require('fs');

const css = fs.readFileSync('C:/Users/admin/GitHub/scalably/scalably-membership-web/src/styles/globals.css', 'utf8');

const lines = css.split('\n');
lines.forEach((l, i) => {
  if (l.includes('image-gallery') || l.includes('custom-gallery') || l.includes('gallery-wrapper')) {
    console.log(`L${i + 1}: ${l}`);
  }
});

