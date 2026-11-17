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
  console.log('Card bounding box:', box);

  // The white circle is at box.x + box.width / 2, box.y + 15
  const probeX = box.x + box.width / 2;
  const probeY = box.y + 14;

  const hitElements = await page.evaluate(({ probeX, probeY }) => {
    const els = document.elementsFromPoint(probeX, probeY);
    return els.map(el => ({
      tagName: el.tagName,
      className: el.className,
      id: el.id,
      outerHTML: el.outerHTML.substring(0, 200),
      computedStyle: {
        background: window.getComputedStyle(el).background,
        backgroundColor: window.getComputedStyle(el).backgroundColor,
        borderRadius: window.getComputedStyle(el).borderRadius,
        fill: el.getAttribute ? el.getAttribute('fill') : undefined
      }
    }));
  }, { probeX, probeY });

  console.log('Hit elements at probe point:', JSON.stringify(hitElements, null, 2));

  await browser.close();
})();

