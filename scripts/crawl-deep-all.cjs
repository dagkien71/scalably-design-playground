const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '..', 'src', 'cloned-pages');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

async function run() {
  console.log('--- Starting Deep Multi-Page Authenticated Crawler ---');
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  // 1. Login
  console.log('Logging in to test-membership.scalably.com...');
  await page.goto('https://test-membership.scalably.com/en/login', { waitUntil: 'networkidle', timeout: 30000 });
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com');
  await page.locator('input[name="password"]').fill('Scablyapp123@');
  await Promise.all([
    page.waitForNavigation({ timeout: 20000 }).catch(e => console.log('Navigation event:', e.message)),
    page.locator('button[type="submit"]').click()
  ]);
  await page.waitForTimeout(3000);
  console.log('Logged in successfully. Current URL:', page.url());

  // 2. Target routes to crawl
  const targets = [
    { id: 'auth-community-about-us', url: 'https://test-membership.scalably.com/en/community/147/about-us', name: 'Community About Us' },
    { id: 'auth-community-checkout', url: 'https://test-membership.scalably.com/en/community/147/checkout', name: 'Community Checkout' },
    { id: 'auth-dashboard-orders', url: 'https://test-membership.scalably.com/en/community/147/dashboard/order', name: 'Dashboard Orders' },
    { id: 'auth-dashboard-stats', url: 'https://test-membership.scalably.com/en/community/147/dashboard/statistic', name: 'Dashboard Statistics' },
    { id: 'auth-campaign-mgmt', url: 'https://test-membership.scalably.com/en/community/147/campaign-management', name: 'Campaign Management' },
    { id: 'auth-cart', url: 'https://test-membership.scalably.com/en/cart', name: 'Cart' },
    { id: 'auth-profile', url: 'https://test-membership.scalably.com/en/profile', name: 'User Profile' },
    { id: 'auth-my-rewards', url: 'https://test-membership.scalably.com/en/my-rewards', name: 'My Rewards' },
    { id: 'pricing', url: 'https://test-membership.scalably.com/en/pricing', name: 'Pricing Plans' }
  ];

  for (const t of targets) {
    try {
      console.log(`Crawling [${t.id}] -> ${t.url}...`);
      const resp = await page.goto(t.url, { waitUntil: 'networkidle', timeout: 25000 });
      await page.waitForTimeout(2000);
      const html = await page.evaluate(() => document.body.innerHTML);
      fs.writeFileSync(path.join(outDir, `${t.id}.html`), html, 'utf8');
      await page.screenshot({ path: path.join(outDir, `${t.id}.png`), fullPage: true });
      console.log(`  ✓ Saved ${t.id}.html (${Math.round(html.length / 1024)} KB)`);
    } catch (err) {
      console.warn(`  ✗ Failed ${t.id}:`, err.message);
    }
  }

  // 3. Crawl Card Detail & Card Checkout Modal/View from Community 147
  try {
    console.log('Navigating to Community 147 to extract Card Detail & Modal...');
    await page.goto('https://test-membership.scalably.com/en/community/147', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(3000);

    // Find and click the first card
    const firstCard = page.locator('.card-hole-mask').first();
    if (await firstCard.count() > 0) {
      console.log('Found card! Clicking on first card...');
      await firstCard.click();
      await page.waitForTimeout(3000);

      const detailHtml = await page.evaluate(() => document.body.innerHTML);
      fs.writeFileSync(path.join(outDir, 'auth-card-detail.html'), detailHtml, 'utf8');
      await page.screenshot({ path: path.join(outDir, 'auth-card-detail.png') });
      console.log(`  ✓ Saved auth-card-detail.html (${Math.round(detailHtml.length / 1024)} KB), current URL: ${page.url()}`);

      // Check if there is a Buy/Checkout button in modal or page
      const buyBtn = page.locator('button:has-text("Buy"), button:has-text("Purchase"), button:has-text("Join"), button:has-text("Get")').first();
      if (await buyBtn.count() > 0) {
        console.log('Found checkout/action button! Clicking...');
        await buyBtn.click();
        await page.waitForTimeout(3000);
        const checkoutModalHtml = await page.evaluate(() => document.body.innerHTML);
        fs.writeFileSync(path.join(outDir, 'auth-card-checkout-flow.html'), checkoutModalHtml, 'utf8');
        await page.screenshot({ path: path.join(outDir, 'auth-card-checkout-flow.png') });
        console.log(`  ✓ Saved auth-card-checkout-flow.html (${Math.round(checkoutModalHtml.length / 1024)} KB)`);
      }
    }
  } catch (err) {
    console.warn('Card detail extraction error:', err.message);
  }

  console.log('--- Deep Multi-Page Crawl Completed ---');
  await browser.close();
}

run().catch(err => {
  console.error('Fatal crawler error:', err);
  process.exit(1);
});

