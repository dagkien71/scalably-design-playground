const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '..', 'src', 'cloned-pages');

async function testCF() {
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

  // Go to community 147 and click Campaign
  await page.goto('https://test-membership.scalably.com/en/community/147', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);

  // Click on Campaign tab/menu
  const campaignMenu = page.locator('h5:has-text("Campaign"), p:has-text("Campaign"), [role="tab"]:has-text("Campaign")').first();
  if (await campaignMenu.count() > 0) {
    console.log('Clicking Campaign menu...');
    await campaignMenu.click();
    await page.waitForTimeout(3000);
    console.log('URL after clicking Campaign:', page.url());
    const cfHtml = await page.evaluate(() => document.body.innerHTML);
    fs.writeFileSync(path.join(outDir, 'auth-community-campaigns.html'), cfHtml, 'utf8');
    await page.screenshot({ path: path.join(outDir, 'auth-community-campaigns.png') });
    console.log('Saved auth-community-campaigns.html');
  }

  // Also click on Review tab/menu
  const reviewMenu = page.locator('h5:has-text("Review"), p:has-text("Review")').first();
  if (await reviewMenu.count() > 0) {
    console.log('Clicking Review menu...');
    await reviewMenu.click();
    await page.waitForTimeout(3000);
    console.log('URL after clicking Review:', page.url());
    const revHtml = await page.evaluate(() => document.body.innerHTML);
    fs.writeFileSync(path.join(outDir, 'auth-community-reviews.html'), revHtml, 'utf8');
    await page.screenshot({ path: path.join(outDir, 'auth-community-reviews.png') });
    console.log('Saved auth-community-reviews.html');
  }

  await browser.close();
}

testCF().catch(console.error);

