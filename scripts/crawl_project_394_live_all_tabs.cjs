const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');
const fs = require('fs');
const path = require('path');

const tabs = [
  { kind: 'membership', id: 'tab-content-pass' },
  { kind: 'voucher', id: 'tab-content-gift' },
  { kind: 'items', id: 'tab-content-products' },
  { kind: 'crowdfunding', id: 'tab-content-crowdfunding' },
  { kind: 'orders', id: 'tab-content-orders' },
  { kind: 'members', id: 'tab-content-members' }
];

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  });
  
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  try {
    console.log('Logging in with community owner credentials...');
    await page.goto('https://test-membership.scalably.com/en/login', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);

    await page.locator('input[name="email"]').fill('camtu187zz@gmail.com');
    await page.locator('input[name="password"]').fill('Scablyapp123@');
    await page.locator('button[type="submit"], button:has-text("Login")').click();
    await page.waitForTimeout(5000);

    console.log('Login successful! Current URL:', page.url());

    const outDir = 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa';

    for (const t of tabs) {
      const url = `https://test-membership.scalably.com/en/community/147/project/394?kind=${t.kind}`;
      console.log(`Crawling real live tab: ${t.kind} -> ${url}`);
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.waitForTimeout(4000);

      // Take screenshot of live tab
      const shotPath = path.join(outDir, `project_394_live_${t.kind}.png`);
      await page.screenshot({ path: shotPath });

      // Save live HTML
      const htmlPath = path.join(outDir, `project_394_live_${t.kind}.html`);
      const html = await page.content();
      fs.writeFileSync(htmlPath, html, 'utf8');
      console.log(`Saved live ${t.kind}: ${html.length} bytes, screenshot: ${shotPath}`);
    }

    console.log('All 6 tabs of live Project 394 crawled successfully!');

  } catch (err) {
    console.error('Crawl error:', err);
  } finally {
    await browser.close();
  }
})();

