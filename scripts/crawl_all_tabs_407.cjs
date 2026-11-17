const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  });
  
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  try {
    // 1. Log in
    await page.goto('https://test-membership.scalably.com/en/login', { waitUntil: 'domcontentloaded' });
    await page.locator('input[name="email"]').fill('camtu187zz@gmail.com');
    await page.locator('input[name="password"]').fill('Scablyapp123@');
    await page.locator('button[type="submit"], button:has-text("Login")').click();
    await page.waitForTimeout(4000);

    const tabs = [
      { name: 'membership', url: 'https://test-membership.scalably.com/en/community/147/project/407?kind=membership' },
      { name: 'gift', url: 'https://test-membership.scalably.com/en/community/147/project/407?kind=voucher' },
      { name: 'items', url: 'https://test-membership.scalably.com/en/community/147/project/407?kind=items' },
      { name: 'crowdfunding', url: 'https://test-membership.scalably.com/en/community/147/project/407?kind=crowdfunding' },
      { name: 'orders', url: 'https://test-membership.scalably.com/en/community/147/project/407?kind=orders' },
      { name: 'members', url: 'https://test-membership.scalably.com/en/community/147/project/407?kind=members' }
    ];

    const results = {};

    for (const t of tabs) {
      console.log(`Navigating to tab: ${t.name}...`);
      await page.goto(t.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.waitForTimeout(3000);
      
      const screenshotPath = `C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_${t.name}.png`;
      await page.screenshot({ path: screenshotPath });
      
      const html = await page.content();
      fs.writeFileSync(`C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_${t.name}.html`, html, 'utf8');
      
      console.log(`Saved tab ${t.name} (HTML size: ${html.length})`);
    }

    console.log('ALL TABS CRAWLED SUCCESSFULLY!');
  } catch (err) {
    console.error('Error crawling tabs:', err);
  } finally {
    await browser.close();
  }
})();

