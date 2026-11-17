const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

// Find the container around the cards in Member Card Store
const storeIdx = html.indexOf('id="community-tab-store"');
const storeHtml = html.substring(storeIdx, storeIdx + 100000);

// Let's find the grid and card styles
const gridMatch = storeHtml.match(/<div class="grid[^"]*"/);
if (gridMatch) console.log('Grid class:', gridMatch[0]);

// Find the first 3 card wrappers in store
const cards = storeHtml.split('<div class="h-full">');
console.log('Total h-full cards:', cards.length - 1);
if (cards.length > 1) {
  console.log('--- CARD 1 WRAPPER (first 600 chars) ---');
  console.log(cards[1].substring(0, 600));
}

