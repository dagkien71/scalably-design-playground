const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:5173/#auth-community-project-detail', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  // Click on the Tab 'Products'
  await page.click('p.cursor-pointer:has-text("Products")');
  await page.waitForTimeout(500);

  // Check if tab-content-products is visible
  const isProdVisible = await page.evaluate(() => {
    const pane = document.getElementById('tab-content-products');
    return pane ? pane.style.display : null;
  });
  console.log('tab-content-products display:', isProdVisible);

  // Click on Item 01 NewBM01 title or button
  await page.click('[title="Item 01 NewBM01"]', { force: true });
  await page.waitForTimeout(600);

  const hash = await page.evaluate(() => window.location.hash);
  console.log('Resulting hash after clicking Item 01 NewBM01:', hash);

  await browser.close();
})();
