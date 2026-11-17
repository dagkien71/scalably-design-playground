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

    await page.goto('https://test-membership.scalably.com/en/community/147?tab=projects', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);

    const projectCardsCount = await page.locator('#projectContainers .projectCard').count();
    console.log('Project cards count:', projectCardsCount);

    const projectsInfo = [];
    for (let i = 0; i < projectCardsCount; i++) {
      const card = page.locator('#projectContainers .projectCard').nth(i);
      const name = await card.locator('h6.projectName').innerText().catch(() => 'no-name');
      // Click or get onclick/link
      const link = await card.locator('a, h6.projectName').first();
      projectsInfo.push({ index: i, name });
    }

    // Let's click on Card 7 (Ascension 2026) or Card 8 (Project 2026)
    console.log('Clicking Card 7: Ascension 2026...');
    await page.locator('#projectContainers .projectCard').nth(7).locator('h6.projectName').click();
    await page.waitForTimeout(4000);
    console.log('Ascension 2026 URL:', page.url());

    // Take screenshot of Ascension 2026
    await page.screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/ascension_2026_live.png' });

    // Go back and check Card 8: Project 2026
    await page.goto('https://test-membership.scalably.com/en/community/147?tab=projects', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    console.log('Clicking Card 8: Project 2026...');
    await page.locator('#projectContainers .projectCard').nth(8).locator('h6.projectName').click();
    await page.waitForTimeout(4000);
    console.log('Project 2026 URL:', page.url());
    await page.screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_2026_live.png' });

  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await browser.close();
  }
})();

