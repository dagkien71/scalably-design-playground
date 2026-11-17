const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');
const fs = require('fs');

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

  await page.goto('https://test-membership.scalably.com/en/community/147', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);

  // Click About Us
  const tab = page.locator('p, span').filter({ hasText: /^About Us$/ }).first();
  await tab.click();
  await page.waitForTimeout(3000);
  console.log('URL after clicking About Us:', page.url());

  await page.screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/real_live_click_about_us.png' });
  const html = await page.content();
  fs.writeFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/real_live_click_about_us.html', html);

  await browser.close();
  console.log('About us captured!');
})();

