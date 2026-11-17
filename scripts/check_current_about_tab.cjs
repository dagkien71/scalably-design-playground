const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Users/admin/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe',
    headless: true
  });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173/#community-147', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Click About Us tab
  const aboutTab = await page.$('.community-tab-item:has-text("About Us")');
  if (aboutTab) {
    await aboutTab.click();
    await page.waitForTimeout(1000);
  }

  // Screenshot the entire page
  await page.screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/current_about_us_view.png', fullPage: true });
  console.log('Saved current_about_us_view.png');

  // Inspect what is visible in #community-tab-about
  const aboutPane = await page.$('#community-tab-about');
  if (aboutPane) {
    const text = await aboutPane.innerText();
    const html = await aboutPane.innerHTML();
    console.log('About pane text length:', text.length);
    console.log('About pane text:', JSON.stringify(text));
    console.log('About pane html length:', html.length);
  } else {
    console.log('#community-tab-about NOT found!');
  }

  await browser.close();
})();

