const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Users/admin/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe',
    headless: true
  });
  const page = await browser.newPage();
  // Try different viewport widths (e.g. 1280, 1440, 1600)
  for (const width of [1280, 1440, 1600, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('http://localhost:5173/#community-147', { waitUntil: 'networkidle' });

    // Click Member Card Store
    const storeTab = await page.$('.community-tab-item:has-text("Member Card Store")');
    if (storeTab) {
      await storeTab.click();
      await page.waitForTimeout(500);
    }

    const pass3 = await page.$('[title="Coffee Lover Pass 03"]');
    if (pass3) {
      const data = await page.evaluate(el => {
        const col = el.closest('.h-full');
        const card = col.querySelector('.card-hole-mask');
        const btn = col.querySelector('button');
        return {
          colW: col.getBoundingClientRect().width,
          cardW: card ? card.getBoundingClientRect().width : null,
          btnW: btn ? btn.getBoundingClientRect().width : null,
          btnVisible: btn ? window.getComputedStyle(btn).display : null
        };
      }, pass3);
      console.log(`Viewport ${width}:`, data);
    }
  }

  await browser.close();
})();

