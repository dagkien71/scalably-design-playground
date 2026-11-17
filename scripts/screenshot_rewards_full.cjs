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

  // Take screenshot of the first card's entire container
  const btn = await page.$('button:has-text("Get Now")');
  if (btn) {
    const cardCol = await btn.evaluateHandle(el => el.closest('.relative.flex.flex-col'));
    await cardCol.asElement().screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/verify_rewards_full_card.png' });
    console.log('Saved verify_rewards_full_card.png');

    const box = await page.evaluate(el => {
      const col = el.closest('.relative.flex.flex-col');
      const card = col.querySelector('.card-hole-mask');
      const b = col.querySelector('button');
      return {
        cardW: card.getBoundingClientRect().width,
        btnW: b.getBoundingClientRect().width,
        cardL: card.getBoundingClientRect().left,
        btnL: b.getBoundingClientRect().left
      };
    }, btn);
    console.log('Rewards card vs btn alignment:', box);
  }

  await browser.close();
})();

