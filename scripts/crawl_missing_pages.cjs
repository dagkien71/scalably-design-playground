const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '..', 'src', 'cloned-pages');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

function sanitizeHtml(html) {
  // 1. Replace Next.js encoded image URLs
  html = html.replace(/src="\/_next\/image\?url=([^"&]+)[^"]*"/g, (match, encodedUrl) => {
    let decoded = decodeURIComponent(encodedUrl);
    if (!decoded.startsWith('http')) decoded = 'https://test-membership.scalably.com' + decoded;
    return `src="${decoded}"`;
  });

  // 2. Fix double protocol
  html = html.replace(/https:\/\/test-membership\.scalably\.comhttps:\/\//g, 'https://');
  html = html.replace(/https:\/\/test-membership\.scalably\.comhttp:\/\//g, 'http://');

  // 3. Ensure images have src if srcset exists but src is placeholder/empty
  html = html.replace(/<img([^>]+)>/g, (match, attrs) => {
    if (!attrs.includes('src="') && attrs.includes('srcset="')) {
      const srcMatch = attrs.match(/srcset="([^,\s]+)/);
      if (srcMatch) {
        return `<img src="${srcMatch[1]}"${attrs}>`;
      }
    }
    return match;
  });

  return html;
}

async function run() {
  console.log('=== Starting Crawl for Missing Scalably Pages ===');
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });
  const page = await context.newPage();

  // 1. Authenticate
  console.log('Authenticating at https://test-membership.scalably.com/en/login...');
  await page.goto('https://test-membership.scalably.com/en/login', { waitUntil: 'networkidle', timeout: 30000 });
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com');
  await page.locator('input[name="password"]').fill('Scablyapp123@');
  await Promise.all([
    page.waitForNavigation({ timeout: 20000 }).catch(e => console.log('Navigation event:', e.message)),
    page.locator('button[type="submit"]').click()
  ]);
  await page.waitForTimeout(3000);
  console.log('Login complete. Current page:', page.url());

  // 2. Discover invitation links from community 147 invites page
  console.log('Navigating to community invites to find active invite links...');
  await page.goto('https://test-membership.scalably.com/en/community/147/invites', { waitUntil: 'networkidle', timeout: 25000 });
  await page.waitForTimeout(3000);

  // Extract all text and links from invites table
  const inviteLinks = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll('a, span, p, td, div'))
      .map(el => el.innerText?.trim())
      .filter(txt => txt && (txt.includes('/invite') || txt.includes('/onboarding') || txt.includes('invitation')));
    return Array.from(new Set(links));
  });
  console.log('Discovered invite tokens/links on invites page:', inviteLinks);

  // 3. Define target pages to crawl
  const targets = [
    // Invitation links management
    { id: 'auth-community-invites', url: 'https://test-membership.scalably.com/en/community/147/invites', name: 'Community Invitation Links' },
    // Project management
    { id: 'auth-community-project', url: 'https://test-membership.scalably.com/en/community/147/project', name: 'Community Projects' },
    // Create Project
    { id: 'auth-community-project-create', url: 'https://test-membership.scalably.com/en/community/147/project/create', name: 'Create Project' },
    // Shop Detail / Item Detail (Pass / Item 1 & 2)
    { id: 'auth-shop-item-detail', url: 'https://test-membership.scalably.com/en/community/147/item/1', name: 'Shop Item Detail' },
    { id: 'auth-shop-item-detail-2', url: 'https://test-membership.scalably.com/en/community/147/item/2', name: 'Shop Item Detail 2' },
    // Community Settings
    { id: 'auth-community-settings', url: 'https://test-membership.scalably.com/en/community/147/settings', name: 'Community Settings' },
    // Community Review Module
    { id: 'auth-community-review', url: 'https://test-membership.scalably.com/en/community/147/review', name: 'Community Reviews' },
    { id: 'auth-community-review-shop', url: 'https://test-membership.scalably.com/en/community/147/review/shop/1', name: 'Shop Review Detail' },
    // User Settings
    { id: 'auth-user-settings', url: 'https://test-membership.scalably.com/en/setting', name: 'User Account Settings' }
  ];

  for (const t of targets) {
    try {
      console.log(`\nCrawling [${t.id}] -> ${t.url}...`);
      await page.goto(t.url, { waitUntil: 'networkidle', timeout: 30000 });
      
      // Wait for skeleton detachment (up to 5 seconds)
      try {
        await page.waitForFunction(() => {
          const shimmers = document.querySelectorAll('[class*="shimmer"]');
          return shimmers.length === 0;
        }, { timeout: 6000 });
        console.log('  -> All skeleton placeholders fully loaded.');
      } catch (e) {
        console.log('  -> Shimmer wait timeout or no shimmers, continuing.');
      }
      await page.waitForTimeout(1500);

      let html = await page.evaluate(() => document.body.innerHTML);
      html = sanitizeHtml(html);
      
      const filePath = path.join(outDir, `${t.id}.html`);
      fs.writeFileSync(filePath, html, 'utf8');
      await page.screenshot({ path: path.join(outDir, `${t.id}.png`), fullPage: true });
      console.log(`  ✓ Successfully crawled & saved ${t.id}.html (${Math.round(html.length / 1024)} KB)`);
    } catch (err) {
      console.error(`  ✗ Error crawling ${t.id}:`, err.message);
    }
  }

  await browser.close();
  console.log('\n=== Crawl Complete ===');
}

run();

