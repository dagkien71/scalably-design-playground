const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({ 
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  try {
    const res = await page.goto('http://localhost:3000/community/147/checkout', { waitUntil: 'networkidle', timeout: 8000 });
    console.log('Status:', res ? res.status() : 'null');
    await page.screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/real_dev3_checkout.png' });
  } catch (err) {
    console.log('Error navigating to dev3 checkout:', err.message);
  }
  
  await browser.close();
})();

