const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  page.on('console', msg => console.log('PAGE CONSOLE:', msg.text()));

  await page.addInitScript(() => {
    window.addEventListener('click', e => {
      console.log('CLICKED:', e.target.tagName, e.target.className, e.target.textContent?.substring(0, 40));
    }, true);
  });

  await page.goto('http://localhost:5173/#auth-community-project-detail', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  console.log('--- Clicking Products Tab ---');
  await page.click('p.cursor-pointer:has-text("Products")');
  await page.waitForTimeout(500);

  console.log('--- Clicking Item 01 NewBM01 ---');
  await page.click('[title="Item 01 NewBM01"]', { force: true });
  await page.waitForTimeout(500);

  console.log('FINAL HASH:', await page.evaluate(() => window.location.hash));
  await browser.close();
})();

