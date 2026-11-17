const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Users/admin/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe',
    headless: true
  });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });

  console.log('Navigating to live Project 407...');
  await page.goto('https://test-membership.scalably.com/en/community/147/project/407?kind=membership', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);

  await page.screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/live_proj_407_main.png' });

  // Get all tab items on Project 407
  const tabs = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('a, button, p, span, div')).filter(el => {
      const t = el.innerText?.trim();
      return ['Pass', 'Gift', 'Products', 'Crowdfunding', 'Orders', 'Members', 'About Us', 'About'].includes(t) && el.offsetHeight > 0 && el.offsetHeight < 60;
    }).map(el => ({ text: el.innerText.trim(), tag: el.tagName, cls: el.className }));
  });

  console.log('Tabs found on live Project 407:', tabs);

  // Check if there is an About tab or description
  const pageText = await page.evaluate(() => document.body.innerText);
  console.log('Does live Project 407 mention About:', pageText.includes('About'));

  await browser.close();
})();

