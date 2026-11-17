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
    console.log('Navigating to login...');
    await page.goto('https://test-membership.scalably.com/en/login', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);

    await page.locator('input[name="email"]').fill('camtu187zz@gmail.com');
    await page.locator('input[name="password"]').fill('Scablyapp123@');
    await page.locator('button[type="submit"], button:has-text("Login")').click();
    await page.waitForTimeout(4000);

    console.log('Navigating to community 147 projects tab...');
    await page.goto('https://test-membership.scalably.com/en/community/147?tab=projects', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);

    const projects = await page.evaluate(() => {
      const items = Array.from(document.querySelectorAll('a[href*="/project/"]'));
      return items.map(a => ({
        href: a.href,
        text: a.innerText.trim().replace(/\n+/g, ' | ')
      }));
    });
    console.log('Projects list on community 147:', JSON.stringify(projects, null, 2));

    await page.screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/community_147_all_projects.png' });

  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await browser.close();
  }
})();

