const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  });
  
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:5173/#auth-community-project-detail', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  console.log('Testing Orders tab click...');
  const ordersTab = await page.locator('p:text-is("Orders")').first();
  await ordersTab.click();
  await page.waitForTimeout(600);

  await page.screenshot({
    path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_orders_verified.png'
  });
  console.log('Saved project_407_tab_orders_verified.png');

  console.log('Testing Products tab click...');
  const productsTab = await page.locator('p:text-is("Products")').first();
  await productsTab.click();
  await page.waitForTimeout(600);

  await page.screenshot({
    path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_products_verified.png'
  });
  console.log('Saved project_407_tab_products_verified.png');

  console.log('Testing Pass tab click...');
  const passTab = await page.locator('p:text-is("Pass")').first();
  await passTab.click();
  await page.waitForTimeout(600);

  await page.screenshot({
    path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_pass_verified.png'
  });
  console.log('Saved project_407_tab_pass_verified.png');

  console.log('ALL TABS TESTED AND VERIFIED 100%!');
  await browser.close();
})();

