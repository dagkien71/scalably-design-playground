const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '..', 'src', 'cloned-pages');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

async function run() {
  console.log('--- Launching Chrome for Authenticated Crawl ---');
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  console.log('1. Navigating to login...');
  await page.goto('https://test-membership.scalably.com/en/login', { waitUntil: 'networkidle', timeout: 30000 });

  console.log('2. Entering credentials (camtu187zz@gmail.com)...');
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com');
  await page.locator('input[name="password"]').fill('Scablyapp123@');

  console.log('3. Clicking Login button...');
  await Promise.all([
    page.waitForNavigation({ timeout: 20000 }).catch(e => console.log('Navigation event:', e.message)),
    page.locator('button[type="submit"]').click()
  ]);

  await page.waitForTimeout(4000);
  console.log('Current URL after login attempt:', page.url());
  await page.screenshot({ path: path.join(outDir, 'after-login.png') });

  // Save session storage
  const sessionPath = path.join(outDir, 'auth-session.json');
  await context.storageState({ path: sessionPath });
  console.log('Storage state saved to:', sessionPath);

  // List of authenticated target pages to crawl
  const authenticatedPages = [
    { id: 'auth-home', url: 'https://test-membership.scalably.com/en', name: 'Logged-in Home' },
    { id: 'auth-community-147', url: 'https://test-membership.scalably.com/en/community/147', name: 'Community 147 (Lumaris Owner)' },
    { id: 'auth-dashboard-147', url: 'https://test-membership.scalably.com/en/community/147/dashboard', name: 'Creator Dashboard' },
    { id: 'auth-dashboard-member', url: 'https://test-membership.scalably.com/en/community/147/dashboard/member', name: 'Member Management' },
    { id: 'auth-dashboard-issuance', url: 'https://test-membership.scalably.com/en/community/147/dashboard/issuance', name: 'Pass Issuance' },
    { id: 'auth-notifications', url: 'https://test-membership.scalably.com/en/notifications', name: 'Notifications' },
    { id: 'auth-my-wallet', url: 'https://test-membership.scalably.com/en/my-wallet', name: 'My Wallet' },
    { id: 'auth-order-history', url: 'https://test-membership.scalably.com/en/order-history', name: 'Order History' },
    { id: 'auth-settings', url: 'https://test-membership.scalably.com/en/setting', name: 'Account Settings' }
  ];

  for (const target of authenticatedPages) {
    try {
      console.log(`Crawling [${target.id}]: ${target.url} ...`);
      const resp = await page.goto(target.url, { waitUntil: 'networkidle', timeout: 30000 });
      await page.waitForTimeout(2000);

      const html = await page.evaluate(() => document.body.innerHTML);
      const title = await page.title();
      const finalUrl = page.url();

      fs.writeFileSync(path.join(outDir, `${target.id}.html`), html, 'utf8');
      await page.screenshot({ path: path.join(outDir, `${target.id}.png`), fullPage: true });

      console.log(`  -> Status: ${resp ? resp.status() : 'OK'}, Final URL: ${finalUrl}, Length: ${html.length}`);
    } catch (err) {
      console.error(`  -> Failed crawling ${target.id}:`, err.message);
    }
  }

  console.log('--- Finished Authenticated Crawl ---');
  await browser.close();
}

run().catch(err => {
  console.error('Fatal error in authenticated crawler:', err);
  process.exit(1);
});

