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
    const cardMask = await pass3.evaluateHandle(el => el.closest('.card-hole-mask'));
    const outerWrapper = await cardMask.evaluateHandle(el => el.closest('.h-full'));
    
    await outerWrapper.asElement().screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/pass3_single_card.png' });
    console.log('Saved pass3_single_card.png');

    const details = await page.evaluate(el => {
      const mask = el.closest('.card-hole-mask');
      const outer = mask.closest('.h-full');
      const btn = outer.querySelector('button');
      const maskRect = mask.getBoundingClientRect();
      const btnRect = btn ? btn.getBoundingClientRect() : null;
      const outerRect = outer.getBoundingClientRect();

      // Check the SVG and the hole in mask
      const svgs = Array.from(mask.parentElement.querySelectorAll('svg')).map(s => ({
        w: s.getBoundingClientRect().width,
        h: s.getBoundingClientRect().height,
        display: window.getComputedStyle(s).display,
        html: s.outerHTML
      }));

      // Find any element positioned near the top center of mask
      const allEls = Array.from(mask.querySelectorAll('*'));
      const topEls = allEls.filter(e => {
        const r = e.getBoundingClientRect();
        return r.top - maskRect.top < 30 && r.height > 0 && r.width > 0;
      }).map(e => ({
        tag: e.tagName,
        cls: e.className,
        rect: {
          top: e.getBoundingClientRect().top - maskRect.top,
          left: e.getBoundingClientRect().left - maskRect.left,
          w: e.getBoundingClientRect().width,
          h: e.getBoundingClientRect().height
        },
        style: {
          background: window.getComputedStyle(e).background,
          borderRadius: window.getComputedStyle(e).borderRadius
        }
      }));

      return {
        maskRect,
        btnRect,
        outerRect,
        svgs,
        topEls
      };
    }, pass3);

    console.log('Pass 3 details:', JSON.stringify(details, null, 2));
  }

  await browser.close();
})();

