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
  const cssInfo = await page.evaluate(el => {
    const before = window.getComputedStyle(el, '::before');
    const after = window.getComputedStyle(el, '::after');
    const mask = window.getComputedStyle(el);
    return {
      maskImage: mask.maskImage || mask.webkitMaskImage,
      clipPath: mask.clipPath,
      before: {
        content: before.content,
        background: before.background,
        backgroundImage: before.backgroundImage,
        position: before.position,
        width: before.width,
        height: before.height,
        borderRadius: before.borderRadius,
        border: before.border
      },
      after: {
        content: after.content,
        background: after.background,
        backgroundImage: after.backgroundImage,
        position: after.position,
        width: after.width,
        height: after.height,
        borderRadius: after.borderRadius,
        border: after.border
      }
    };
  }, card);

  console.log('CSS Info on .card-hole-mask:', JSON.stringify(cssInfo, null, 2));

  await browser.close();
})();

