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

  // Find the element with title="Coffee Lover Pass 03"
  const pass3 = await page.$('[title="Coffee Lover Pass 03"]');
  if (pass3) {
    console.log('Found Coffee Lover Pass 03');
    const cardCol = await pass3.evaluateHandle(el => el.closest('.relative.flex.flex-col'));
    
    // Scroll into view
    await pass3.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);

    // Screenshot the row of cards containing Coffee Lover Pass 03
    const grid = await pass3.evaluateHandle(el => el.closest('.grid') || el.closest('[class*="grid"]'));
    if (grid) {
      await grid.asElement().screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/actual_pass3_grid.png' });
      console.log('Saved actual_pass3_grid.png');
    }

    // Inspect Coffee Lover Pass 03 card vs button
    const dims = await page.evaluate(el => {
      const col = el.closest('.relative.flex.flex-col');
      const cardMask = col.querySelector('.card-hole-mask');
      const btn = col.querySelector('button');
      const cardRect = cardMask ? cardMask.getBoundingClientRect() : null;
      const btnRect = btn ? btn.getBoundingClientRect() : null;
      const colRect = col.getBoundingClientRect();
      return {
        col: { w: colRect.width, l: colRect.left, r: colRect.right },
        card: cardRect ? { w: cardRect.width, l: cardRect.left, r: cardRect.right } : null,
        btn: btnRect ? { w: btnRect.width, l: btnRect.left, r: btnRect.right, class: btn.className } : null
      };
    }, pass3);

    console.log('Dims of Pass 3 card vs button:', JSON.stringify(dims, null, 2));
  } else {
    console.log('Coffee Lover Pass 03 NOT found!');
  }

  await browser.close();
})();

