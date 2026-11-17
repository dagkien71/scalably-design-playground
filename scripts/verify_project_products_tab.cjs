const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe'
  });

  // 1. Mobile Viewport (390 x 844)
  const mobilePage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mobilePage.goto('http://localhost:5173/#auth-community-project-detail', { waitUntil: 'networkidle' });
  await mobilePage.waitForTimeout(500);

  // Click Products Tab
  const productsTab = await mobilePage.$('text="Products"');
  if (productsTab) {
    await productsTab.click();
    await mobilePage.waitForTimeout(500);
  }

  await mobilePage.screenshot({
    path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_products_mock_mobile.png'
  });
  console.log('Mobile screenshot saved');

  // 2. Desktop Viewport (1440 x 900)
  const desktopPage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await desktopPage.goto('http://localhost:5173/#auth-community-project-detail', { waitUntil: 'networkidle' });
  await desktopPage.waitForTimeout(500);

  const desktopProdTab = await desktopPage.$('text="Products"');
  if (desktopProdTab) {
    await desktopProdTab.click();
    await desktopPage.waitForTimeout(500);
  }

  await desktopPage.screenshot({
    path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_products_mock_desktop.png'
  });
  console.log('Desktop screenshot saved');

  await browser.close();
})();

