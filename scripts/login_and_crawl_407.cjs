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
    console.log('Navigating to login page...');
    await page.goto('https://test-membership.scalably.com/en/login', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);

    console.log('Filling in credentials...');
    await page.locator('input[name="email"]').fill('camtu187zz@gmail.com');
    await page.locator('input[name="password"]').fill('Scablyapp123@');

    console.log('Clicking login...');
    await page.locator('button[type="submit"], button:has-text("Login")').click();

    // Wait for redirect or navigation
    await page.waitForTimeout(5000);
    console.log('Post-login URL:', page.url());

    // Take screenshot after login
    await page.screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/after_login.png' });

    // Now navigate to the target project 407 URL
    console.log('Navigating to target project 407...');
    await page.goto('https://test-membership.scalably.com/en/community/147/project/407?kind=membership', {
      waitUntil: 'domcontentloaded',
      timeout: 30000
    });

    await page.waitForTimeout(5000);
    console.log('Project 407 URL:', page.url());

    // Screenshot of project 407
    await page.screenshot({
      path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_live.png'
    });
    console.log('Saved project_407_live.png');

    const html = await page.content();
    fs.writeFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_live.html', html, 'utf8');
    console.log('Live HTML saved! Size:', html.length);
  } catch (err) {
    console.error('Login/Crawl error:', err.message);
  } finally {
    await browser.close();
  }
})();

