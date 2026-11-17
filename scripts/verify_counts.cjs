const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe'
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:5173/#auth-community-project-detail', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  // Check Passes
  const passCards = await page.locator('#tab-content-pass .itemCard, #tab-content-pass button[title]').count();
  console.log('Pass cards in tab-content-pass:', passCards);

  // Check Products
  await page.evaluate(() => {
    const p = Array.from(document.querySelectorAll('p.cursor-pointer')).find(el => el.textContent.trim() === 'Products');
    if (p) p.click();
  });
  await page.waitForTimeout(500);
  const productCards = await page.locator('#tab-content-products .itemCard, #tab-content-products button[title]').count();
  console.log('Product cards in tab-content-products:', productCards);

  // Check Orders
  await page.evaluate(() => {
    const p = Array.from(document.querySelectorAll('p.cursor-pointer')).find(el => el.textContent.trim() === 'Orders');
    if (p) p.click();
  });
  await page.waitForTimeout(500);
  const orderRows = await page.locator('#tab-content-orders tbody tr').count();
  console.log('Order rows in tab-content-orders:', orderRows);

  // Check Members
  await page.evaluate(() => {
    const p = Array.from(document.querySelectorAll('p.cursor-pointer')).find(el => el.textContent.trim() === 'Members');
    if (p) p.click();
  });
  await page.waitForTimeout(500);
  const memberElements = await page.locator('#tab-content-members img[alt="User"], #tab-content-members .title-small-16').count();
  console.log('Member elements in tab-content-members:', memberElements);

  await browser.close();
})();

