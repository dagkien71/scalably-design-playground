const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project.html', 'utf8');

const target = html.indexOf('<h2 class="text-xl font-medium text-gray-900">Create Project</h2>');
if (target !== -1) {
  console.log('Context after header:');
  console.log(html.slice(target, target + 2500));
}

