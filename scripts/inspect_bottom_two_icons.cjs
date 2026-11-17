const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  await page.goto('http://localhost:5173/#community-147');
  await page.waitForTimeout(800);

  const icons = await page.evaluate(() => {
    const row = document.querySelector('.border-y.border-base-gray-50 .flex.items-center.flex-row.gap-2');
    if (!row) return 'No row';
    return Array.from(row.children).map((c, i) => ({
      index: i,
      className: c.className,
      html: c.innerHTML.slice(0, 200)
    }));
  });

  console.log('Bottom icons:', JSON.stringify(icons, null, 2));
  await browser.close();
})();

