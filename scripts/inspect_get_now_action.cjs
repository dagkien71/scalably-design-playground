const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '..', 'src', 'cloned-pages');

async function testModal() {
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  // Login
  await page.goto('https://test-membership.scalably.com/en/login', { waitUntil: 'networkidle' });
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com');
  await page.locator('input[name="password"]').fill('Scablyapp123@');
  await page.locator('button[type="submit"]').click();
  await page.waitForTimeout(3000);

  // Navigate to Card Detail
  const cardUrl = 'https://test-membership.scalably.com/en/community/147/membership/1502?communityId=147&tab=membership';
  await page.goto(cardUrl, { waitUntil: 'networkidle' });
  await page.waitForTimeout(4000);

  // Click Get Now
  const btn = page.locator('button:has-text("Get Now")').first();
  console.log('Clicking Get Now...');
  await btn.click();
  await page.waitForTimeout(3000);

  // Check what appeared
  console.log('Current URL:', page.url());
  await page.screenshot({ path: path.join(outDir, 'after-get-now-click.png') });

  // Check modals or drawers or toast
  const modalText = await page.evaluate(() => {
    const dialogs = document.querySelectorAll('[role="dialog"], [class*="modal"], [class*="drawer"], [class*="popup"], .Toastify');
    return Array.from(dialogs).map(d => d.innerText.trim());
  });
  console.log('Dialogs / Modals text:', modalText);

  // Check if router navigated or query changed
  console.log('Final URL:', page.url());

  await browser.close();
}

testModal().catch(console.error);

