const fs = require('fs');
const css = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/styles/index.css', 'utf8');
console.log('Includes text-base-black-10?', css.includes('text-base-black-10'));
console.log('Tail of index.css:');
console.log(css.slice(-400));

