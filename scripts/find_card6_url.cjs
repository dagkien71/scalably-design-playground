const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  });
  
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  try {
    await page.goto('https://test-membership.scalably.com/en/login', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);
    await page.locator('input[name="email"]').fill('camtu187zz@gmail.com');
    await page.locator('input[name="password"]').fill('Scablyapp123@');
    await page.locator('button[type="submit"], button:has-text("Login")').click();
    await page.waitForTimeout(4000);

    await page.goto('https://test-membership.scalably.com/en/community/147?tab=projects', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);

    console.log('Clicking Card 6: AutoTest Project...');
    await page.locator('#projectContainers .projectCard').nth(6).locator('h6.projectName').click();
    await page.waitForTimeout(4000);
    console.log('Card 6 URL:', page.url());

  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await browser.close();
  }
})();

