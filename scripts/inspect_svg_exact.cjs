const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Users/admin/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe',
    headless: true
  });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173/#auth-my-rewards', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const card = await page.$('.card-hole-mask');
  const box = await card.boundingBox();

  // Inspect the exact SVG markup
  const svgHtml = await page.evaluate(el => {
    const parent = el.closest('.relative.w-full');
    const svgDiv = parent.querySelector('.absolute.left-0.right-0.top-0');
    return svgDiv ? svgDiv.innerHTML : 'no svgDiv';
  }, card);

  console.log('SVG HTML in rewards page:', svgHtml);

  // Also check if there is any other element inside relative.w-full
  const children = await page.evaluate(el => {
    const parent = el.closest('.relative.w-full');
    return Array.from(parent.children).map(c => ({
      tag: c.tagName,
      cls: c.className,
      rect: c.getBoundingClientRect()
    }));
  }, card);

  console.log('Children of relative.w-full:', children);

  await browser.close();
})();

