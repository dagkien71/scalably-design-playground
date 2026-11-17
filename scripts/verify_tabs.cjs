const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');
const path = require('path');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe'
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:5173/#auth-community-project-detail', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const tabs = ['Gift', 'Products', 'Crowdfunding', 'Orders', 'Members', 'Pass'];
  const outDir = 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa';

  for (const t of tabs) {
    console.log('Clicking tab:', t);
    await page.locator(`p.cursor-pointer:has-text("${t}")`).first().click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(outDir, `verified_tab_${t.toLowerCase()}.png`) });
  }

  await browser.close();
  console.log('All tabs verified successfully!');
})();

