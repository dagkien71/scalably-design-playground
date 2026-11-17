const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Users/admin/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe',
    headless: true
  });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });

  // 1. Check My Rewards
  await page.goto('http://localhost:5173/#auth-my-rewards', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const rewardsCard = await page.$('.card-hole-mask');
  if (rewardsCard) {
    const parent = await rewardsCard.evaluateHandle(el => el.closest('.relative.flex.flex-col') || el.parentElement);
    await parent.asElement().screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/verify_rewards_fixed.png' });
    console.log('Saved verify_rewards_fixed.png');

    const rewardsDims = await page.evaluate(el => {
      const card = el.closest('.card-hole-mask');
      const col = card.closest('.relative.flex.flex-col');
      const btn = col.querySelector('button');
      return {
        cardW: card.getBoundingClientRect().width,
        btnW: btn ? btn.getBoundingClientRect().width : null
      };
    }, rewardsCard);
    console.log('Rewards card vs button dimensions:', rewardsDims);
  }

  // 2. Check Community 147 Member Card Store
  await page.goto('http://localhost:5173/#community-147', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const storeTab = await page.$('.community-tab-item:has-text("Member Card Store")');
  if (storeTab) {
    await storeTab.click();
    await page.waitForTimeout(1000);
  }

  // Find Coffee Lover Pass 03
  const pass3 = await page.$('[title="Coffee Lover Pass 03"]');
  if (pass3) {
    await pass3.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);

    const card = await pass3.evaluateHandle(el => el.closest('.card-hole-mask'));
    const outer = await card.evaluateHandle(el => el.closest('.h-full'));
    await outer.asElement().screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/verify_pass3_fixed.png' });
    console.log('Saved verify_pass3_fixed.png');

    // Also screenshot the 4 cards row
    const grid = await pass3.evaluateHandle(el => el.closest('.grid'));
    if (grid) {
      await grid.asElement().screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/verify_store_row_fixed.png' });
      console.log('Saved verify_store_row_fixed.png');
    }

    const storeDims = await page.evaluate(el => {
      const card = el.closest('.card-hole-mask');
      const col = card.closest('.h-full');
      const btn = col.querySelector('button');
      return {
        cardW: card.getBoundingClientRect().width,
        btnW: btn ? btn.getBoundingClientRect().width : null
      };
    }, pass3);
    console.log('Store Pass 3 card vs button dimensions:', storeDims);
  }

  await browser.close();
})();

