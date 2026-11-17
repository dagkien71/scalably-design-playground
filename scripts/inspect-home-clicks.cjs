const fs = require('fs');
const path = require('path');

const homePath = path.join(__dirname, '..', 'src', 'components', 'LiveOriginalHome.tsx');
const content = fs.readFileSync(homePath, 'utf8');

const targets = ['Sign in', 'Login', 'Ant Community', 'Lumaris', 'Terms', 'Privacy'];
targets.forEach(t => {
  let pos = 0;
  while ((pos = content.indexOf(t, pos)) !== -1) {
    console.log(`[${t}] at pos ${pos}: ...${content.substring(Math.max(0, pos - 150), pos + 150)}...`);
    pos += t.length;
  }
});
