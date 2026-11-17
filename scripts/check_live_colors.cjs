const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe'
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  await page.goto('https://test-membership.scalably.com/en/login', { waitUntil: 'domcontentloaded' });
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com');
  await page.locator('input[name="password"]').fill('Scablyapp123@');
  await page.locator('button[type="submit"], button:has-text("Login")').click();
  await page.waitForTimeout(4000);

  await page.goto('https://test-membership.scalably.com/en/community/147/project/394?kind=membership', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);

  const colors = await page.evaluate(() => {
    const shopH5 = Array.from(document.querySelectorAll('h5')).find(h => h.textContent.includes('Shop'));
    const inputH2 = document.querySelector('h2');
    const body = document.body;
    return {
      bodyColor: window.getComputedStyle(body).color,
      shopH5Color: shopH5 ? window.getComputedStyle(shopH5).color : null,
      shopH5Bg: shopH5 ? window.getComputedStyle(shopH5).backgroundColor : null,
      inputH2Color: inputH2 ? window.getComputedStyle(inputH2).color : null,
    };
  });

  console.log('Live Project 394 colors:', colors);
  await browser.close();
})();

