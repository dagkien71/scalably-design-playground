const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');
const fs = require('fs');
const path = require('path');

(async () => {
  // Create a temp profile dir
  const tempProfile = 'C:/Users/admin/.gemini/antigravity/scratch/temp_chrome_profile';
  if (!fs.existsSync(tempProfile)) {
    fs.mkdirSync(tempProfile, { recursive: true });
  }

  // Copy Cookies and Local Storage from Default profile
  const srcDefault = 'C:/Users/admin/AppData/Local/Google/Chrome/User Data/Default';
  const destDefault = path.join(tempProfile, 'Default');
  if (!fs.existsSync(destDefault)) {
    fs.mkdirSync(destDefault, { recursive: true });
  }

  try {
    const filesToCopy = ['Network/Cookies', 'Local Storage'];
    for (const f of filesToCopy) {
      const srcP = path.join(srcDefault, f);
      const destP = path.join(destDefault, f);
      if (fs.existsSync(srcP)) {
        fs.cpSync(srcP, destP, { recursive: true, force: true });
        console.log('Copied', f);
      }
    }
  } catch (e) {
    console.log('Copy warning:', e.message);
  }

  try {
    const context = await chromium.launchPersistentContext(tempProfile, {
      headless: true,
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      viewport: { width: 1440, height: 900 }
    });

    const page = context.pages().length ? context.pages()[0] : await context.newPage();
    console.log('Navigating with profile to project 407...');
    await page.goto('https://test-membership.scalably.com/en/community/147/project/407?kind=membership', {
      waitUntil: 'domcontentloaded',
      timeout: 30000
    });

    await page.waitForTimeout(4000);
    console.log('Final URL:', page.url());

    await page.screenshot({
      path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/crawl_project_407_auth.png'
    });
    console.log('Screenshot saved!');

    const html = await page.content();
    fs.writeFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/crawl_project_407_auth.html', html, 'utf8');
    console.log('HTML saved! Size:', html.length);

    await context.close();
  } catch (err) {
    console.error('Error:', err.message);
  }
})();

