const fs = require('fs');
const s = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project-detail.html', 'utf8');

function findEmptyMarkers(tabId) {
  const start = s.indexOf('id="' + tabId + '"');
  if (start === -1) return;
  const nextTab = s.indexOf('class="project-tab-pane"', start + 10);
  const chunk = s.substring(start, nextTab !== -1 ? nextTab : start + 3000);
  console.log('=== TAB:', tabId, '===');
  console.log('Length:', chunk.length);
  const svgIdx = chunk.indexOf('<svg');
  if (svgIdx !== -1) {
    console.log('Has SVG at offset:', svgIdx);
    const beforeSvg = chunk.substring(0, svgIdx);
    console.log('Last div before SVG:', beforeSvg.substring(beforeSvg.lastIndexOf('<div')));
  }
}

['tab-content-pass', 'tab-content-gift', 'tab-content-crowdfunding', 'tab-content-orders', 'tab-content-members'].forEach(findEmptyMarkers);

