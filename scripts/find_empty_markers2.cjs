const fs = require('fs');
const s = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project-detail.html', 'utf8');

const tabIds = ['tab-content-pass', 'tab-content-gift', 'tab-content-products', 'tab-content-crowdfunding', 'tab-content-orders', 'tab-content-members'];

tabIds.forEach((id, i) => {
  const start = s.indexOf('id="' + id + '"');
  const nextId = tabIds[i + 1];
  const end = nextId ? s.indexOf('id="' + nextId + '"') : s.indexOf('</div>\n</div></div></div></div></div></div>');
  const chunk = s.substring(start, end);
  console.log('=== TAB:', id, 'Length:', chunk.length);
  // Look for text or svg inside
  const textMatches = chunk.match(/<p[^>]*>([^<]+)<\/p>/g) || [];
  console.log('  Paragraphs:', textMatches.slice(0, 3));
});

