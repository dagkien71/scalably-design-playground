const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  });
  
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  try {
    console.log('Navigating to target URL...');
    const response = await page.goto('https://test-membership.scalably.com/en/community/147/project/407?kind=membership', {
      waitUntil: 'domcontentloaded',
      timeout: 30000
    });
    console.log('Response status:', response ? response.status() : 'no response');
    console.log('Current URL:', page.url());

    await page.waitForTimeout(4000);
    console.log('After wait URL:', page.url());

    // Screenshot
    await page.screenshot({
      path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/crawl_project_407.png'
    });
    console.log('Saved crawl_project_407.png');

    const html = await page.content();
    fs.writeFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/crawl_project_407.html', html, 'utf8');
    console.log('HTML saved! Size:', html.length);
  } catch (err) {
    console.error('Crawl error:', err.message);
  } finally {
    await browser.close();
  }
})();

