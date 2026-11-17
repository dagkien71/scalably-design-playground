const fs = require('fs');

const cartStore = fs.readFileSync('C:/Users/admin/GitHub/scalably/scalably-membership-web/src/store/cart.ts', 'utf8');
console.log(cartStore);

