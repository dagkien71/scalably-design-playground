const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Users/admin/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe',
    headless: true
  });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173/#community-147', { waitUntil: 'networkidle' });

  // Click Member Card Store
  const storeTab = await page.$('.community-tab-item:has-text("Member Card Store")');
  if (storeTab) {
    await storeTab.click();
    await page.waitForTimeout(1000);
  }

  const buttons = await page.evaluate(() => {
    const store = document.querySelector('#community-tab-store');
    const btns = Array.from(store.querySelectorAll('button')).filter(b => b.innerText.includes('Get Now'));
    return btns.map((b, i) => {
      const bRect = b.getBoundingClientRect();
      // find previous sibling or parent's card
      const col = b.closest('.h-full') || b.closest('.relative.flex.flex-col') || b.parentElement;
      const card = col ? col.querySelector('.card-hole-mask') : null;
      const cRect = card ? card.getBoundingClientRect() : null;
      return {
        i,
        btnText: b.innerText.trim(),
        btnRect: { w: bRect.width, h: bRect.height, l: bRect.left, r: bRect.right },
        cardRect: cRect ? { w: cRect.width, h: cRect.height, l: cRect.left, r: cRect.right } : null,
        parentColClass: col ? col.className : null
      };
    });
  });

  console.log('Buttons found:', buttons);

  await browser.close();
})();

