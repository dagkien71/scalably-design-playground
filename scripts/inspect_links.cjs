const fs = require('fs');
const path = require('path');

const playgroundDir = 'C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground';

function inspectFile(filename) {
  const file = path.join(playgroundDir, 'src/cloned-pages', filename);
  if (!fs.existsSync(file)) return;
  const html = fs.readFileSync(file, 'utf8');

  console.log(`\n=================== FILE: ${filename} ===================`);
  
  // Find hrefs
  const hrefRegex = /href="([^"]+)"/g;
  let match;
  const hrefs = new Set();
  while ((match = hrefRegex.exec(html)) !== null) {
    hrefs.add(match[1]);
  }
  console.log('--- Unique hrefs: ---');
  hrefs.forEach(h => console.log('  ', h));

  // Find buttons or clickable text
  const textMatches = html.match(/>([^<]{3,30})<\/(button|span|p|h1|h2|h3|h4|div)>/g) || [];
  const interestingKeywords = ['Dashboard', 'Member', 'Issuance', 'Wallet', 'Notification', 'Order', 'Setting', 'Shop', 'Campaign', 'Review', 'Login', 'Register', 'Lumaris'];
  const found = new Set();
  for (const tm of textMatches) {
    const text = tm.replace(/<[^>]+>/g, '').trim();
    if (interestingKeywords.some(k => text.toLowerCase().includes(k.toLowerCase()))) {
      found.add(text);
    }
  }
  console.log('--- Interactive Elements / Texts found: ---');
  found.forEach(t => console.log('  ', t));
}

inspectFile('auth-community-147.html');
inspectFile('auth-dashboard-147.html');
inspectFile('auth-my-wallet.html');
inspectFile('auth-notifications.html');
inspectFile('auth-order-history.html');
