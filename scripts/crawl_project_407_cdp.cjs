const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');
const fs = require('fs');

(async () => {
  try {
    console.log('Connecting to Chrome on port 9222 via CDP...');
    const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
    const contexts = browser.contexts();
    console.log('Found contexts:', contexts.length);
    const context = contexts[0];

    const pages = context.pages();
    console.log('Open pages:', pages.length);
    pages.forEach((p, i) => console.log(i, p.url()));

    // Open a new tab or reuse
    const page = await context.newPage();
    console.log('Navigating to project 407 on live test-membership...');
    await page.goto('https://test-membership.scalably.com/en/community/147/project/407?kind=membership', {
      waitUntil: 'domcontentloaded',
      timeout: 30000
    });

    await page.waitForTimeout(4000);
    console.log('Current URL:', page.url());

    // Screenshot
    await page.screenshot({
      path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/crawl_project_407_cdp.png'
    });
    console.log('Saved crawl_project_407_cdp.png');

    const html = await page.content();
    fs.writeFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/crawl_project_407_cdp.html', html, 'utf8');
    console.log('HTML saved! Size:', html.length);

    await page.close();
  } catch (err) {
    console.error('CDP Crawl Error:', err.message);
  }
})();

