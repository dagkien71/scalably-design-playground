const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-card-detail.html', 'utf8');

// Search for any button or link in the content part (after id="sidebar")
const contentHtml = html.slice(html.indexOf('id="sidebar"'));
console.log('Content length:', contentHtml.length);

const buttons = contentHtml.match(/<button[^>]*>[\s\S]*?<\/button>/g) || [];
console.log('Buttons count:', buttons.length);
buttons.slice(0, 10).forEach((b, i) => {
  console.log(`Button ${i}:`, b.slice(0, 150));
});

const anchors = contentHtml.match(/<a[^>]*>[\s\S]*?<\/a>/g) || [];
console.log('\nAnchors count:', anchors.length);
anchors.slice(0, 10).forEach((a, i) => {
  console.log(`Anchor ${i}:`, a.slice(0, 150));
});

