const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  const results = [];

  const checkCurrentHash = async (expectedHash, stepName) => {
    await page.waitForTimeout(600);
    const hash = await page.evaluate(() => window.location.hash);
    const pass = hash === expectedHash;
    results.push({ step: stepName, expected: expectedHash, actual: hash, pass });
    console.log(`[${pass ? 'PASS' : 'FAIL'}] ${stepName}: Expected ${expectedHash}, got ${hash}`);
  };

  // 1. Initial Load at community-147
  await page.goto('http://localhost:5173/#community-147');
  await page.waitForTimeout(1000);
  await checkCurrentHash('#community-147', '1. Initial load at community-147');

  // 2. Click Pass Card -> auth-card-detail
  await page.evaluate(() => {
    const card = document.querySelector('.card-hole-mask, [class*="card-hole"], [class*="aspect-[3/4]"]');
    if (card) card.click();
  });
  await checkCurrentHash('#auth-card-detail', '2. Click Card -> Card Detail');

  // 3. Click Back on Card Detail -> community-147
  await page.evaluate(() => {
    const backBtn = document.querySelector('button[aria-label="Back"], #goBack') || 
                    Array.from(document.querySelectorAll('button, div, span, a')).find(el => el.textContent && el.textContent.trim() === 'Back');
    if (backBtn) backBtn.click();
  });
  await checkCurrentHash('#community-147', '3. Click Back -> Back to Community');

  // 4. Click Orders History in Sidebar -> auth-order-history
  await page.evaluate(() => {
    const orderBtn = Array.from(document.querySelectorAll('span, p')).find(el => el.textContent && el.textContent.trim() === 'Orders History');
    if (orderBtn) orderBtn.click();
  });
  await checkCurrentHash('#auth-order-history', '4. Click Orders History in Sidebar');

  // Back to community
  await page.goto('http://localhost:5173/#community-147');
  await page.waitForTimeout(800);

  // 5. Click Sidebar Settings Gear -> auth-community-settings
  await page.evaluate(() => {
    const gear = document.querySelector('.hover\\:rotate-\\[260deg\\]') || document.querySelector('svg path[fill="#4A4A4A"]')?.closest('span, div');
    if (gear) gear.click();
  });
  await checkCurrentHash('#auth-community-settings', '5. Click Sidebar Settings Gear');

  // Back to community
  await page.goto('http://localhost:5173/#community-147');
  await page.waitForTimeout(800);

  // 6. Click Sidebar Campaign -> auth-community-campaigns
  await page.evaluate(() => {
    const camp = Array.from(document.querySelectorAll('h5, p, span')).find(el => el.textContent && el.textContent.trim() === 'Campaign');
    if (camp) camp.click();
  });
  await checkCurrentHash('#auth-community-campaigns', '6. Click Sidebar Campaign');

  // Back to community
  await page.goto('http://localhost:5173/#community-147');
  await page.waitForTimeout(800);

  // 7. Click Sidebar Review -> auth-community-review
  await page.evaluate(() => {
    const rev = Array.from(document.querySelectorAll('h5, p, span')).find(el => el.textContent && el.textContent.trim() === 'Review');
    if (rev) rev.click();
  });
  await checkCurrentHash('#auth-community-review', '7. Click Sidebar Review');

  // 8. Go to Checkout -> Click Get Now -> auth-order-history
  await page.goto('http://localhost:5173/#auth-community-checkout');
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const getNowBtn = document.querySelector('#getNow') || Array.from(document.querySelectorAll('button, div')).find(el => el.textContent && el.textContent.trim() === 'Get Now');
    if (getNowBtn) getNowBtn.click();
  });
  await checkCurrentHash('#auth-order-history', '8. Click Get Now on Checkout -> Order History');

  // 9. Go to Project -> Click Add Item / Create Member Card -> auth-community-project-create
  await page.goto('http://localhost:5173/#auth-community-project');
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const addBtn = document.querySelector('.addItem, .createMemberCard') || Array.from(document.querySelectorAll('button, div')).find(el => el.textContent && (el.textContent.includes('Add Item') || el.textContent.includes('Create Member Card')));
    if (addBtn) addBtn.click();
  });
  await checkCurrentHash('#auth-community-project-create', '9. Click Add Item on Project -> Project Wizard');

  // Back to community
  await page.goto('http://localhost:5173/#community-147');
  await page.waitForTimeout(800);

  // 10. Click Profile in sidebar -> auth-profile
  await page.evaluate(() => {
    const profile = document.querySelector('img[alt="sidebar.avatar"]')?.closest('div.hover\\:bg-primary-50') || document.querySelector('div[title="Lumaris"]');
    if (profile) profile.click();
  });
  await checkCurrentHash('#auth-profile', '10. Click Profile in Sidebar -> User Profile');

  // Back to community
  await page.goto('http://localhost:5173/#community-147');
  await page.waitForTimeout(800);

  // 11. Click Wallet Icon (Child 0 in bottom row) -> auth-wallet
  await page.evaluate(() => {
    const row = document.querySelector('.border-y.border-base-gray-50 .flex.items-center.flex-row.gap-2');
    if (row && row.children[0]) {
      const btn = row.children[0].querySelector('.cursor-pointer') || row.children[0];
      btn.click();
    }
  });
  await checkCurrentHash('#auth-wallet', '11. Click Wallet Icon (Child 0) -> auth-wallet');

  // Back to community
  await page.goto('http://localhost:5173/#community-147');
  await page.waitForTimeout(800);

  // 12. Click Notification Bell Icon (Child 1 in bottom row) -> auth-notifications
  await page.evaluate(() => {
    const row = document.querySelector('.border-y.border-base-gray-50 .flex.items-center.flex-row.gap-2');
    if (row && row.children[1]) {
      const btn = row.children[1].querySelector('.cursor-pointer') || row.children[1];
      btn.click();
    }
  });
  await checkCurrentHash('#auth-notifications', '12. Click Notification Bell (Child 1) -> auth-notifications');

  // 13. Test Login Page Fake Login Action -> community-147
  await page.goto('http://localhost:5173/#login');
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const form = document.querySelector('form');
    if (form) form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    else {
      const btn = Array.from(document.querySelectorAll('button, div')).find(el => el.textContent && (el.textContent.trim() === 'Log in' || el.textContent.trim() === 'Sign in'));
      if (btn) btn.click();
    }
  });
  await checkCurrentHash('#community-147', '13. Submit Login Form -> Fake Login into Community');

  // Screenshot final result
  await page.screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/action_navigation_100_pass.png' });

  await browser.close();
  console.log('\n--- ALL NAVIGATION TESTS COMPLETED ---');
  console.log(JSON.stringify(results, null, 2));
})();
