const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-card-detail.html', 'utf8');

console.log('Contains animate-pulse:', html.includes('animate-pulse'));
console.log('Contains skeleton:', html.toLowerCase().includes('skeleton'));

// Check how many occurrences
const pulses = (html.match(/animate-pulse/g) || []).length;
console.log('Number of animate-pulse elements:', pulses);

// Find where main content is
const mainIdx = html.indexOf('<main');
if (mainIdx !== -1) {
  console.log('Main element found:', html.substring(mainIdx, mainIdx + 500));
} else {
  console.log('No <main> tag, checking #__next:');
  const nextIdx = html.indexOf('id="__next"');
  console.log(html.substring(nextIdx, nextIdx + 500));
}

