const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '..', 'src', 'cloned-pages');

async function crawlCardDetail() {
  console.log('--- Crawling Fully-Loaded Card Detail (Waiting for Data) ---');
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
  console.log('Navigating to Card Detail URL:', cardUrl);
  await page.goto(cardUrl, { waitUntil: 'networkidle', timeout: 40000 });

  console.log('Waiting for shimmer / skeleton to disappear and real content to load...');
  // Wait up to 15s for shimmers to disappear
  await page.waitForFunction(() => {
    const shimmers = document.querySelectorAll('[class*="shimmer"]');
    return shimmers.length === 0;
  }, { timeout: 20000 }).catch(e => console.log('Wait shimmer notice:', e.message));

  await page.waitForTimeout(4000);

  // Check if shimmer still exists
  const shimmerCount = await page.evaluate(() => document.querySelectorAll('[class*="shimmer"]').length);
  console.log('Shimmer count remaining:', shimmerCount);

  // Check texts loaded
  const pageTexts = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, button, span, p'))
      .map(el => el.innerText ? el.innerText.trim() : '')
      .filter(t => t.length > 3 && t.length < 50)
      .slice(0, 30);
  });
  console.log('Loaded elements sample:', pageTexts);

  const html = await page.evaluate(() => document.body.innerHTML);
  fs.writeFileSync(path.join(outDir, 'auth-card-detail.html'), html, 'utf8');
  await page.screenshot({ path: path.join(outDir, 'auth-card-detail.png'), fullPage: true });
  console.log(`✓ Successfully saved full auth-card-detail.html (${Math.round(html.length / 1024)} KB)`);

  await browser.close();
}

crawlCardDetail().catch(err => {
  console.error('Error crawling card detail:', err);
  process.exit(1);
});

