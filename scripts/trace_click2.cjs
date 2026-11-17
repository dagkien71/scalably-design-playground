const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:5173/#auth-community-project-detail', { waitUntil: 'networkidle' });
  await page.click('p.cursor-pointer:has-text("Products")');
  await page.waitForTimeout(500);

  const cardBox = await page.locator('[title="Item 01 NewBM01"]').boundingBox();
  console.log('Card Box:', cardBox);

  // Directly click using element.click() in JS to avoid Playwright coordinate confusion
  await page.$eval('[title="Item 01 NewBM01"]', el => el.click());
  await page.waitForTimeout(500);

  console.log('FINAL HASH:', await page.evaluate(() => window.location.hash));
  await browser.close();
})();

