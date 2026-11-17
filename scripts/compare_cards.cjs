const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

// Find all occurrences of the card hole mask or header track
const cards = html.split('<div class="card-hole-mask');
console.log('Total card-hole-mask found:', cards.length - 1);

for (let i = 1; i <= Math.min(3, cards.length - 1); i++) {
  console.log(`\n=================== CARD ${i} HEADER ===================`);
  const cardChunk = cards[i].substring(0, 4000);
  
  // Find svg or anything with circle/rect
  const svgMatches = cardChunk.match(/<svg[\s\S]*?<\/svg>/g);
  if (svgMatches) {
    console.log(`Card ${i} has ${svgMatches.length} SVGs:`);
    svgMatches.forEach((s, sIdx) => {
      console.log(`-- SVG ${sIdx + 1} (${s.length} chars) --`);
      console.log(s);
    });
  }
  
  // Also look for any div with rounded-full or circle or absolute in card header
  const absMatches = cardChunk.match(/<div class="absolute[^"]*"[\s\S]*?<\/div>/g);
  if (absMatches) {
    console.log(`Card ${i} absolute divs:`, absMatches.length);
  }
}

