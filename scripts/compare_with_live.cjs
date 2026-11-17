const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe'
  });

  const outDir = 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa';

  // 1. CAPTURE REAL LIVE SITE (test-membership.scalably.com)
  const liveContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const livePage = await liveContext.newPage();
  
  console.log('Logging in to live site...');
  await livePage.goto('https://test-membership.scalably.com/en/login', { waitUntil: 'domcontentloaded' });
  await livePage.waitForTimeout(2000);
  await livePage.locator('input[name="email"]').fill('camtu187zz@gmail.com');
  await livePage.locator('input[name="password"]').fill('Scablyapp123@');
  await livePage.locator('button[type="submit"], button:has-text("Login")').click();
  await livePage.waitForTimeout(4000);

  console.log('Navigating to live Project 394...');
  await livePage.goto('https://test-membership.scalably.com/en/community/147/project/394?kind=membership', { waitUntil: 'networkidle' });
  await livePage.waitForTimeout(2000);
  await livePage.screenshot({ path: `${outDir}/confirm_real_live_page.png` });
  console.log('Captured confirm_real_live_page.png');

  // 2. CAPTURE LOCAL CLONED PLAYGROUND (localhost:5173)
  const localPage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await localPage.goto('http://localhost:5173/#auth-community-project-detail', { waitUntil: 'networkidle' });
  await localPage.waitForTimeout(2000);
  await localPage.screenshot({ path: `${outDir}/confirm_cloned_playground_page.png` });
  console.log('Captured confirm_cloned_playground_page.png');

  // 3. CAPTURE MOBILE VIEW OF BOTH
  const mobileLive = await liveContext.newPage();
  await mobileLive.setViewportSize({ width: 390, height: 844 });
  await mobileLive.goto('https://test-membership.scalably.com/en/community/147/project/394?kind=membership', { waitUntil: 'networkidle' });
  await mobileLive.waitForTimeout(1500);
  await mobileLive.screenshot({ path: `${outDir}/confirm_real_live_mobile.png` });
  console.log('Captured confirm_real_live_mobile.png');

  const mobileLocal = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mobileLocal.goto('http://localhost:5173/#auth-community-project-detail', { waitUntil: 'networkidle' });
  await mobileLocal.waitForTimeout(1500);
  await mobileLocal.screenshot({ path: `${outDir}/confirm_cloned_playground_mobile.png` });
  console.log('Captured confirm_cloned_playground_mobile.png');

  await browser.close();
  console.log('Comparison verification completed successfully!');
})();

