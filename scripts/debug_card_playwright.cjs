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
    await page.waitForTimeout(1000);
  }

  // Get the first card
  const firstCard = await page.$('.card-hole-mask');
  if (firstCard) {
    const box = await firstCard.boundingBox();
    console.log('First card box:', JSON.stringify(box));
    
    // Screenshot just the first card and its button
    const cardParent = await firstCard.evaluateHandle(el => el.closest('.relative.flex.flex-col'));
    if (cardParent) {
      await cardParent.asElement().screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/debug_first_card.png' });
      console.log('Saved debug_first_card.png');
    }

    // Inspect elements inside cardParent
    const elements = await page.evaluate(el => {
      const results = [];
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_ELEMENT);
      const parentRect = el.getBoundingClientRect();
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const style = window.getComputedStyle(node);
        const rect = node.getBoundingClientRect();
        // check elements in the top 45px of card
        if (rect.top - parentRect.top < 45 && rect.height > 0) {
          results.push({
            tag: node.tagName,
            className: node.className,
            offsetRel: { top: rect.top - parentRect.top, left: rect.left - parentRect.left, width: rect.width, height: rect.height },
            background: style.backgroundImage || style.background,
            backgroundColor: style.backgroundColor,
            borderRadius: style.borderRadius
          });
        }
      }
      return results;
    }, cardParent);
    
    console.log('Elements in top 45px of card 1:', JSON.stringify(elements, null, 2));
  }

  // Also inspect the Get Now button width vs card width
  const btn = await page.$('.relative.flex.flex-col button:has-text("Get Now")');
  if (btn) {
    const btnBox = await btn.boundingBox();
    console.log('Get Now button box:', JSON.stringify(btnBox));
  }

  await browser.close();
})();
