const fs = require('fs');

const styles = JSON.parse(fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/live-crawl/live-styles.json', 'utf-8'));
let combinedCss = styles.join('\n\n/* ==================== STYLESHEET CHUNK ==================== */\n\n');

// Clean anti-fouc if present
combinedCss = combinedCss.replace(/body\s*\{\s*display\s*:\s*none\s*\}/g, '/* anti-fouc removed */');

fs.writeFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/styles/live-exact.css', combinedCss, 'utf-8');
console.log('Saved live-exact.css, size:', (combinedCss.length / 1024).toFixed(1), 'KB');
