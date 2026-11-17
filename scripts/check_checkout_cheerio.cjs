const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-checkout.html', 'utf8');
const cheerio = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/cheerio');
const $ = cheerio.load(html);

console.log('Sidebar classes:', $('#sidebar').attr('class'));
console.log('Sidebar parent classes:', $('#sidebar').parent().attr('class'));
console.log('Containers inside #sidebar:');
$('#sidebar').children().each((i, el) => {
  console.log(i, el.tagName, $(el).attr('class'), $(el).attr('style'));
});

const back = $('button:contains("Back"), div:contains("Back")').first();
console.log('Back button parent chain:');
let curr = back;
for (let i = 0; i < 6 && curr.length; i++) {
  console.log(i, curr[0].tagName, curr.attr('class'), curr.attr('style'));
  curr = curr.parent();
}

