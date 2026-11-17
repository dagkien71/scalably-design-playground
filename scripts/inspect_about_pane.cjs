const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const idx = html.indexOf('class="community-tab-pane" style="display: none; padding-top: 1rem;"');
console.log('Pane found at:', idx);
if (idx !== -1) {
  console.log(html.substring(idx - 50, idx + 2000));
} else {
  // search for community-tab-about as pane
  const pIdx = html.indexOf('id="community-tab-about"', 900000);
  console.log('Pane at:', pIdx);
  console.log(html.substring(pIdx, pIdx + 2000));
}

