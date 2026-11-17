const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  });
  
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  try {
    await page.goto('https://test-membership.scalably.com/en/login', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);
    await page.locator('input[name="email"]').fill('camtu187zz@gmail.com');
    await page.locator('input[name="password"]').fill('Scablyapp123@');
    await page.locator('button[type="submit"], button:has-text("Login")').click();
    await page.waitForTimeout(4000);

    console.log('Going to community 147 projects tab...');
    await page.goto('https://test-membership.scalably.com/en/community/147?tab=projects', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);

    const projectCardsCount = await page.locator('#projectContainers .projectCard').count();
    console.log('Project cards count:', projectCardsCount);

    for (let i = 0; i < projectCardsCount; i++) {
      const card = page.locator('#projectContainers .projectCard').nth(i);
      const name = await card.locator('h6.projectName').innerText().catch(() => 'no-name');
      const text = await card.innerText().catch(() => '');
      console.log(`Card ${i}: ${name} -> ${text.replace(/\n+/g, ' | ')}`);
    }

    if (projectCardsCount > 0) {
      console.log('Clicking first project...');
      await page.locator('#projectContainers .projectCard').first().locator('h6.projectName').click();
      await page.waitForTimeout(4000);
      console.log('Navigated project URL:', page.url());
      await page.screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/first_live_project.png' });
    }
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await browser.close();
  }
})();

