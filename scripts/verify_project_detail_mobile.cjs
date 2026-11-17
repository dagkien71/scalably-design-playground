const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  });
  // iPhone 14 / modern mobile viewport
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });

  try {
    await page.goto('http://localhost:5173/#auth-community-project-detail', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    await page.screenshot({
      path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_detail_mobile_verified.png',
      fullPage: false
    });
    console.log('Mobile screenshot saved to project_detail_mobile_verified.png');
  } catch (err) {
    console.error('Mobile test failed:', err);
  } finally {
    await browser.close();
  }
})();

