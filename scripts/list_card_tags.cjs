const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const idx = html.indexOf('title="Coffee Lover Pass 03"');
const cardStart = html.lastIndexOf('<div class="h-full">', idx);
const cardEnd = html.indexOf('<div class="h-full">', idx);

console.log('--- CARD 6 (Pass 03) DOM STRUCTURE ---');
const cardHtml = html.substring(cardStart, cardEnd);
// print all tags
const tags = [...cardHtml.matchAll(/<([a-zA-Z0-9]+)([^>]*)>/g)];
tags.forEach(t => {
  const tagName = t[1];
  const attrs = t[2];
  if (['defs', 'filter', 'feGaussianBlur', 'linearGradient', 'stop'].includes(tagName)) return;
  console.log(`<${tagName} ${attrs.substring(0, 80)}>`);
});

