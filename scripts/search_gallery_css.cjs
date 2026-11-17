const fs = require('fs');
const path = require('path');

function searchGalleryCss(dir) {
  const files = fs.readdirSync(dir, { withFileTypes: true });
  for (const f of files) {
    const full = path.join(dir, f.name);
    if (f.isDirectory() && !f.name.includes('node_modules') && !f.name.includes('.git')) {
      searchGalleryCss(full);
    } else if (f.isFile() && (f.name.endsWith('.css') || f.name.endsWith('.scss'))) {
      const content = fs.readFileSync(full, 'utf8');
      if (content.includes('custom-gallery') || content.includes('image-gallery')) {
        console.log(`Found in: ${full}`);
      }
    }
  }
}

searchGalleryCss('C:/Users/admin/GitHub/scalably/scalably-membership-web/src');

