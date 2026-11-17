const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe'
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  await page.goto('https://test-membership.scalably.com/en/login', { waitUntil: 'domcontentloaded' });
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com');
  await page.locator('input[name="password"]').fill('Scablyapp123@');
  await page.locator('button[type="submit"], button:has-text("Login")').click();
  await page.waitForTimeout(4000);

  // 1. Check default /community/147
  await page.goto('https://test-membership.scalably.com/en/community/147', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/real_live_community_147_default.png' });

  // 2. Check tab=products
  await page.goto('https://test-membership.scalably.com/en/community/147?tab=products', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/real_live_community_147_products.png' });
  const htmlProducts = await page.content();
  require('fs').writeFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/real_live_community_147_products.html', htmlProducts);

  // 3. Check tab=memberCardStore
  await page.goto('https://test-membership.scalably.com/en/community/147?tab=memberCardStore', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/real_live_community_147_memberCardStore.png' });
  const htmlMemberCards = await page.content();
  require('fs').writeFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/real_live_community_147_memberCardStore.html', htmlMemberCards);

  // 4. Check tab=aboutUs
  await page.goto('https://test-membership.scalably.com/en/community/147?tab=aboutUs', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/real_live_community_147_aboutUs.png' });

  console.log('All tabs of Community 147 crawled!');
  await browser.close();
})();

