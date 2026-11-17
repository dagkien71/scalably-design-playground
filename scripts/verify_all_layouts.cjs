const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({ 
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  });
  
  // 1. Test mobile device simulation inside playground
  const page = await browser.newPage({ viewport: { width: 420, height: 850 } });
  await page.goto('http://localhost:5173/#auth-order-history');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/order_history_mobile_verified.png' });
  
  // 2. Test desktop checkout with sidebar collapsed & expanded
  const pageDesk = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await pageDesk.goto('http://localhost:5173/#auth-community-checkout');
  await pageDesk.waitForTimeout(1000);
  await pageDesk.screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/checkout_desktop_verified.png' });
  
  await browser.close();
  console.log('Screenshots saved successfully');
})();

