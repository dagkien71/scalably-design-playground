const fs = require('fs');
const { PNG } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/pngjs');

// Let's load http://localhost:5173/#auth-my-rewards in Playwright and take a screenshot!
const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Users/admin/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe',
    headless: true
  });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173/#auth-my-rewards', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  // Take screenshot of the first card
  const card = await page.$('.card-hole-mask');
  if (card) {
    const parent = await card.evaluateHandle(el => el.closest('.relative.flex.flex-col') || el.parentElement);
    await parent.asElement().screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/rewards_card_rendered.png' });
    console.log('Saved rewards_card_rendered.png');
  }

  await browser.close();
})();

