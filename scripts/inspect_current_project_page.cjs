const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project.html', 'utf8');

console.log('File size:', html.length);
console.log('Includes EmptyMembership or empty illustration?', html.includes('EmptyMembership') || html.includes('illustration') || html.includes('No project'));
const searchIdx = html.indexOf('Create Project');
if (searchIdx !== -1) {
  console.log('Around Create Project:');
  console.log(html.slice(searchIdx - 200, searchIdx + 800));
}

