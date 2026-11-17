const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-checkout.html', 'utf8');

const contentHtml = html.slice(html.indexOf('id="sidebar"'));
const backIdx = contentHtml.indexOf('aria-label="Back"');
if (backIdx !== -1) {
  console.log(contentHtml.slice(backIdx - 50, backIdx + 400));
} else {
  const m = contentHtml.indexOf('Back');
  console.log(contentHtml.slice(m - 50, m + 400));
}

