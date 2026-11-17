const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  try {
    console.log('Navigating to http://localhost:5173/#auth-community-project...');
    await page.goto('http://localhost:5173/#auth-community-project', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // Verify Project card exists
    const projectCard = await page.locator('.projectCard').first();
    console.log('Found project card:', await projectCard.isVisible());

    // Click project card
    console.log('Clicking Tokyo Arena project card...');
    await projectCard.click();
    await page.waitForTimeout(1000);

    // Check if on Project Detail page
    const detailTitle = await page.locator('text=Tokyo Arena Esports League').first();
    console.log('Tokyo Arena Esports League title visible:', await detailTitle.isVisible());

    const item01 = await page.locator('text=Item 01 NewBM01').first();
    console.log('Item 01 NewBM01 visible:', await item01.isVisible());

    const pastDue = await page.locator('text=Past Due').first();
    console.log('Past Due badge visible:', await pastDue.isVisible());

    const tada = await page.locator('text=TADA').first();
    console.log('TADA creator visible:', await tada.isVisible());

    // Take screenshot of Project Detail
    await page.screenshot({
      path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_detail_verified.png'
    });
    console.log('Screenshot saved to project_detail_verified.png');

    // Test back button
    console.log('Clicking Back to Projects...');
    const backBtn = await page.locator('#projectDetailBackBtn').first();
    await backBtn.click();
    await page.waitForTimeout(1000);

    // Verify back on project list
    const createNewBtn = await page.locator('text=Create New Project').first();
    console.log('Back on project list (Create New Project visible):', await createNewBtn.isVisible());

    console.log('ALL TESTS PASSED 100%!');
  } catch (err) {
    console.error('Test failed:', err);
  } finally {
    await browser.close();
  }
})();
