const fs = require('fs');
const files = [
  'auth-home.html',
  'auth-community-147.html',
  'auth-order-history.html',
  'auth-card-detail.html',
  'auth-dashboard-orders.html',
  'auth-dashboard-member.html',
  'auth-community-campaigns.html'
];

files.forEach(file => {
  const p = 'C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/' + file;
  if (!fs.existsSync(p)) return;
  const content = fs.readFileSync(p, 'utf8');
  console.log('===', file, '===');
  
  // Find titles
  const titles = [];
  const re = /title="([^"]+)"/g;
  let m;
  while ((m = re.exec(content)) !== null) {
    if (m[1].length > 3 && !m[1].includes('http') && !titles.includes(m[1])) {
      titles.push(m[1]);
      if (titles.length >= 10) break;
    }
  }
  console.log('Sample titles:', titles);
});

