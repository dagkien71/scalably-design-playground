const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Users/admin/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe',
    headless: true
  });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173/#community-147', { waitUntil: 'networkidle' });

  // Click on Member Card Store
  const storeTab = await page.$('.community-tab-item:has-text("Member Card Store")');
  if (storeTab) {
    await storeTab.click();
    await page.waitForTimeout(1500);
  }

  // Screenshot the store tab
  const storeEl = await page.$('#community-tab-store');
  if (storeEl) {
    await storeEl.screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/current_store_view.png' });
    console.log('Saved current_store_view.png');
  }

  // Measure all cards and their buttons in #community-tab-store
  const cardsInfo = await page.evaluate(() => {
    const store = document.querySelector('#community-tab-store');
    if (!store) return 'store not found';
    
    // Find all card items
    const cards = store.querySelectorAll('.card-hole-mask');
    const results = [];
    cards.forEach((c, idx) => {
      const cRect = c.getBoundingClientRect();
      const parentCol = c.closest('.relative.flex.flex-col') || c.parentElement;
      const btn = parentCol ? parentCol.querySelector('button') : null;
      let btnRect = null;
      if (btn) {
        btnRect = btn.getBoundingClientRect();
      }
      results.push({
        idx,
        card: { width: cRect.width, left: cRect.left, right: cRect.right },
        btn: btnRect ? { width: btnRect.width, left: btnRect.left, right: btnRect.right, visible: btnRect.width > 0 } : null,
        parentColClass: parentCol ? parentCol.className : null
      });
    });
    return results;
  });

  console.log('Cards info:', JSON.stringify(cardsInfo, null, 2));

  await browser.close();
})();

