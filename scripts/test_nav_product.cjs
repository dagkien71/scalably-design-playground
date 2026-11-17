const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:5173/#auth-community-project-detail', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  // Click Products tab
  await page.click('text="Products"');
  await page.waitForTimeout(500);

  // Click Item 01 NewBM01
  await page.click('text="Item 01 NewBM01"', { force: true });
  await page.waitForTimeout(600);

  const hash = await page.evaluate(() => window.location.hash);
  console.log('Current URL hash after click:', hash);
  await browser.close();
})();
