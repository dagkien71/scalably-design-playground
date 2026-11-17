const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe'
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:5173/#auth-community-project-detail', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Find all large elements with blue background or width > 500
  const blueElements = await page.evaluate(() => {
    const results = [];
    const all = document.querySelectorAll('*');
    for (const el of all) {
      const bg = window.getComputedStyle(el).backgroundColor;
      const rect = el.getBoundingClientRect();
      if (rect.width > 300 && rect.height > 300) {
        results.push({
          tag: el.tagName,
          id: el.id,
          className: el.className,
          bg,
          rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height }
        });
      }
    }
    return results;
  });

  console.log('Large elements:', JSON.stringify(blueElements, null, 2));

  await page.screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/debug_giant_blue.png' });

  await browser.close();
})();

