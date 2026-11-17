const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe'
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:5173/#auth-community-project-detail', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const tabs = [
    { name: 'Pass', shot: 'live_crawled_tab_1_pass.png' },
    { name: 'Gift', shot: 'live_crawled_tab_2_gift.png' },
    { name: 'Products', shot: 'live_crawled_tab_3_products.png' },
    { name: 'Crowdfunding', shot: 'live_crawled_tab_4_crowdfunding.png' },
    { name: 'Orders', shot: 'live_crawled_tab_5_orders.png' },
    { name: 'Members', shot: 'live_crawled_tab_6_members.png' },
  ];

  for (const t of tabs) {
    console.log(`Switching to live tab: ${t.name}...`);
    await page.evaluate((tabName) => {
      const allP = Array.from(document.querySelectorAll('p.cursor-pointer'));
      const target = allP.find(p => p.textContent.trim() === tabName);
      if (target) target.click();
    }, t.name);

    await page.waitForTimeout(600);
    await page.screenshot({
      path: `C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/${t.shot}`
    });
    console.log(`Saved ${t.shot}`);
  }

  // Mobile screenshot of Pass tab
  const mobilePage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mobilePage.goto('http://localhost:5173/#auth-community-project-detail', { waitUntil: 'networkidle' });
  await mobilePage.waitForTimeout(1000);
  await mobilePage.screenshot({
    path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/live_crawled_mobile_tab_1_pass.png'
  });
  console.log('Saved live_crawled_mobile_tab_1_pass.png');

  await browser.close();
  console.log('All 100% real live crawled screenshots captured!');
})();

