const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe'
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:5173/#auth-community-project-detail', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  const tabs = [
    { name: 'Pass', shot: 'verify_tab_1_pass.png' },
    { name: 'Gift', shot: 'verify_tab_2_gift.png' },
    { name: 'Products', shot: 'verify_tab_3_products.png' },
    { name: 'Crowdfunding', shot: 'verify_tab_4_crowdfunding.png' },
    { name: 'Orders', shot: 'verify_tab_5_orders.png' },
    { name: 'Members', shot: 'verify_tab_6_members.png' },
  ];

  for (const t of tabs) {
    console.log(`Switching to tab: ${t.name}...`);
    await page.click(`p.cursor-pointer:has-text("${t.name}")`);
    await page.waitForTimeout(400);
    await page.screenshot({
      path: `C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/${t.shot}`
    });
    console.log(`Saved ${t.shot}`);
  }

  // Also take a mobile screenshot of Pass tab
  const mobilePage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mobilePage.goto('http://localhost:5173/#auth-community-project-detail', { waitUntil: 'networkidle' });
  await mobilePage.waitForTimeout(500);
  await mobilePage.screenshot({
    path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/verify_mobile_tab_1_pass.png'
  });
  console.log('Saved mobile screenshot of Pass tab');

  await browser.close();
  console.log('All verification screenshots complete!');
})();

