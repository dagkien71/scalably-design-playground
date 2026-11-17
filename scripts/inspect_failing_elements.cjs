const fs = require('fs');
const cheerio = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/cheerio');

// 1. Inspect Back button in auth-card-detail
const cardDetailHtml = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-card-detail.html', 'utf8');
const $card = cheerio.load(cardDetailHtml);
console.log('--- CARD DETAIL BACK BUTTONS ---');
$card('button, div, a').each((i, el) => {
  const text = $card(el).text().trim();
  if (text.toLowerCase().includes('back')) {
    console.log(i, el.tagName, text, $card(el).attr('class'));
  }
});

// 2. Inspect Get Now in auth-community-checkout
const checkoutHtml = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-checkout.html', 'utf8');
const $checkout = cheerio.load(checkoutHtml);
console.log('\n--- CHECKOUT GET NOW BUTTONS ---');
$checkout('button, div, a').each((i, el) => {
  const text = $checkout(el).text().trim();
  if (text === 'Get Now' || text.includes('Get Now') || text.includes('Pay Now')) {
    console.log(i, el.tagName, text, $checkout(el).attr('class'), $checkout(el).attr('type'));
  }
});

// 3. Inspect Add Item in auth-community-project
const projHtml = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project.html', 'utf8');
const $proj = cheerio.load(projHtml);
console.log('\n--- PROJECT ADD ITEM BUTTONS ---');
$proj('button, div, a').each((i, el) => {
  const text = $proj(el).text().trim();
  if (text.includes('Add Item') || text.includes('Create Member Card')) {
    console.log(i, el.tagName, text, $proj(el).attr('class'));
  }
});

