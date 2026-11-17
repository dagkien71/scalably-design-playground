const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe'
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:5173/#auth-community-project-detail', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  // Click Members Tab via evaluate click
  await page.evaluate(() => {
    const tabs = Array.from(document.querySelectorAll('p.cursor-pointer'));
    const memberTab = tabs.find(t => t.textContent.trim() === 'Members');
    if (memberTab) memberTab.click();
  });
  await page.waitForTimeout(600);

  await page.screenshot({
    path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/verify_tab_6_members.png'
  });
  console.log('Saved verify_tab_6_members.png');

  // Also update header 0 Members to 5 Members
  await browser.close();
})();

