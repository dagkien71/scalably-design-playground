const fs = require('fs');

const styles = JSON.parse(fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-dom/rendered-styles.json', 'utf-8'));
const fullCss = styles.join('\n\n/* --- Next.js Style Block --- */\n\n');
fs.writeFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/styles/cloned-exact.css', fullCss, 'utf-8');
console.log('Saved cloned-exact.css with size:', (fullCss.length / 1024).toFixed(1), 'KB');
