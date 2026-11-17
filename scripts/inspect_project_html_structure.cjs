const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project.html', 'utf8');

console.log('Includes EmptyMembership?', html.includes('EmptyMembership') || html.includes('No projects'));
const createBtnIdx = html.indexOf('createNewProjectBtn');
console.log('createNewProjectBtn idx:', createBtnIdx);
if (createBtnIdx !== -1) {
  console.log(html.slice(createBtnIdx - 300, createBtnIdx + 1200));
}

