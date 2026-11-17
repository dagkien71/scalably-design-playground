const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '..', 'src', 'cloned-pages');

async function crawlCheckoutWithData() {
  console.log('--- Crawling Checkout Page with Real Sample Card Data (Web & Mobile) ---');
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true
  });

  // 1. Web Viewport (1440x900)
  const webContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const webPage = await webContext.newPage();

  console.log('1. Logging in for desktop session...');
  await webPage.goto('https://test-membership.scalably.com/en/login', { waitUntil: 'networkidle' });
  await webPage.locator('input[name="email"]').fill('camtu187zz@gmail.com');
  await webPage.locator('input[name="password"]').fill('Scablyapp123@');
  await webPage.locator('button[type="submit"]').click();
  await webPage.waitForTimeout(3000);

  // Cart query param with template 1502 (Coffee Lover Pass 05)
  const cartJson = JSON.stringify([{ id: 1502, quantity: 1, communityId: 147 }]);
  const checkoutUrl = `https://test-membership.scalably.com/en/community/147/checkout?cart=${encodeURIComponent(cartJson)}&communityId=147`;
  console.log('Navigating to Desktop Checkout with Data:', checkoutUrl);
  await webPage.goto(checkoutUrl, { waitUntil: 'networkidle', timeout: 35000 });

  console.log('Waiting for item and order summary to render...');
  await webPage.waitForFunction(() => {
    return document.querySelectorAll('[class*="shimmer"]').length === 0;
  }, { timeout: 20000 }).catch(e => console.log('Shimmer wait:', e.message));
  await webPage.waitForTimeout(4000);

  const desktopHtml = await webPage.evaluate(() => document.body.innerHTML);
  fs.writeFileSync(path.join(outDir, 'auth-community-checkout.html'), desktopHtml, 'utf8');
  await webPage.screenshot({ path: path.join(outDir, 'auth-community-checkout.png'), fullPage: true });
  console.log(`✓ Saved Desktop auth-community-checkout.html (${Math.round(desktopHtml.length / 1024)} KB)`);

  // Inspect what products are in desktop checkout
  const desktopTexts = await webPage.evaluate(() => {
    return Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, button, span, p'))
      .map(el => el.innerText ? el.innerText.trim() : '')
      .filter(t => t.length > 2 && t.length < 50)
      .slice(0, 35);
  });
  console.log('Desktop Checkout Elements:', desktopTexts);

  // 2. Mobile Viewport (375x812 - iPhone X/13/14)
  console.log('\n2. Crawling Mobile Checkout (375x812)...');
  const mobileContext = await browser.newContext({
    viewport: { width: 375, height: 812 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.5 Mobile/15E148 Safari/604.1',
    isMobile: true,
    hasTouch: true
  });
  const mobilePage = await mobileContext.newPage();

  // Reuse cookies / state from web context
  const cookies = await webContext.cookies();
  await mobileContext.addCookies(cookies);

  console.log('Navigating to Mobile Checkout with Data...');
  await mobilePage.goto(checkoutUrl, { waitUntil: 'networkidle', timeout: 35000 });
  await mobilePage.waitForFunction(() => {
    return document.querySelectorAll('[class*="shimmer"]').length === 0;
  }, { timeout: 20000 }).catch(e => console.log('Mobile shimmer wait:', e.message));
  await mobilePage.waitForTimeout(4000);

  const mobileHtml = await mobilePage.evaluate(() => document.body.innerHTML);
  fs.writeFileSync(path.join(outDir, 'auth-community-checkout-mobile.html'), mobileHtml, 'utf8');
  await mobilePage.screenshot({ path: path.join(outDir, 'auth-community-checkout-mobile.png'), fullPage: true });
  console.log(`✓ Saved Mobile auth-community-checkout-mobile.html (${Math.round(mobileHtml.length / 1024)} KB)`);

  const mobileTexts = await mobilePage.evaluate(() => {
    return Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, button, span, p'))
      .map(el => el.innerText ? el.innerText.trim() : '')
      .filter(t => t.length > 2 && t.length < 50)
      .slice(0, 35);
  });
  console.log('Mobile Checkout Elements:', mobileTexts);

  await browser.close();
  console.log('--- Finished Crawling Checkout for Web and Mobile ---');
}

crawlCheckoutWithData().catch(err => {
  console.error('Fatal error crawling checkout:', err);
  process.exit(1);
});

