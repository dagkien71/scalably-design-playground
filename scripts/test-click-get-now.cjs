const { chromium } = require('playwright-core');

async function testGetNow() {
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  // Login
  console.log('Logging in...');
  await page.goto('https://test-membership.scalably.com/en/login', { waitUntil: 'networkidle' });
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com');
  await page.locator('input[name="password"]').fill('Scablyapp123@');
  await page.locator('button[type="submit"]').click();
  await page.waitForTimeout(3000);

  // Navigate to Card Detail
  const cardUrl = 'https://test-membership.scalably.com/en/community/147/membership/1502?communityId=147&tab=membership';
  console.log('Navigating to Card Detail...');
  await page.goto(cardUrl, { waitUntil: 'networkidle' });
  await page.waitForTimeout(4000);

  // Find Get Now button
  const getNowBtn = page.locator('button:has-text("Get Now"), button:has-text("Buy"), button:has-text("Purchase")').first();
  console.log('Get Now button count:', await getNowBtn.count());
  if (await getNowBtn.count() > 0) {
    console.log('Clicking Get Now button...');
    await Promise.all([
      page.waitForNavigation({ timeout: 10000 }).catch(e => console.log('Navigation:', e.message)),
      getNowBtn.click()
    ]);
    await page.waitForTimeout(4000);
    console.log('Current URL after clicking Get Now:', page.url());
  }

  await browser.close();
}

testGetNow().catch(console.error);

