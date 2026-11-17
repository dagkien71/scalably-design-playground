const fs = require('fs');

const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_orders.html', 'utf8');

const pTable = html.indexOf('<table');
console.log('pTable at:', pTable);
if (pTable !== -1) {
  console.log(html.substring(pTable, pTable + 800));
} else {
  const pNoOrders = html.indexOf('order');
  console.log('order at:', pNoOrders);
  console.log(html.substring(pNoOrders - 200, pNoOrders + 400));
}

