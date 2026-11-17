const fs = require('fs');
const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

const notiIndex = html.indexOf('noti_icon_anim');
if (notiIndex !== -1) {
  console.log('--- Context around noti_icon_anim ---');
  console.log(html.substring(Math.max(0, notiIndex - 400), Math.min(html.length, notiIndex + 600)));
} else {
  console.log('noti_icon_anim not found directly, searching Notification:');
  const nIndex = html.indexOf('Notification');
  if (nIndex !== -1) {
    console.log(html.substring(Math.max(0, nIndex - 200), Math.min(html.length, nIndex + 300)));
  }
}

