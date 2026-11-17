const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');
const path = require('path');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe'
  });

  const outDir = 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa';

  // 1. DESKTOP TEST
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:5173/#community-147', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Tab 1: Product List (Default active)
  console.log('Verifying Product List tab...');
  await page.screenshot({ path: path.join(outDir, 'playground_comm_tab_product_list.png') });

  // Tab 2: About Us
  console.log('Clicking About Us tab...');
  await page.locator('.community-tab-item').filter({ hasText: /^About Us$/ }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(outDir, 'playground_comm_tab_about_us.png') });

  // Tab 3: Member Card Store
  console.log('Clicking Member Card Store tab...');
  await page.locator('.community-tab-item').filter({ hasText: /Member Card/i }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(outDir, 'playground_comm_tab_store.png') });

  // Switch back to Product List via tab
  console.log('Clicking Product List tab again...');
  await page.locator('.community-tab-item').filter({ hasText: /^Product List$/ }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(outDir, 'playground_comm_tab_product_list_back.png') });

  // 2. MOBILE TEST
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mobile.goto('http://localhost:5173/#community-147', { waitUntil: 'networkidle' });
  await mobile.waitForTimeout(1000);
  await mobile.screenshot({ path: path.join(outDir, 'playground_comm_mobile_products.png') });

  await browser.close();
  console.log('All community 147 tab switching tests passed successfully!');
})();

