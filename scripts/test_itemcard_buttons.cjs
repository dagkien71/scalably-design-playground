const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe'
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  // Read auth-community-project-detail.html
  let html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project-detail.html', 'utf8');

  // Convert outer <button class="itemCard to <div class="itemCard and its closing </button> to </div>
  // Wait, let's replace <button class="itemCard with <div class="itemCard and matching </button> with </div>
  // Specifically: replace `<button class="itemCard` with `<div class="itemCard`
  // And let's see how many <button class="itemCard exist!
  const btnCount = (html.match(/<button class="itemCard/g) || []).length;
  console.log('Button.itemCard count:', btnCount);

  await browser.close();
})();

