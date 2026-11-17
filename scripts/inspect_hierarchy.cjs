const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({ 
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  });
  const page = await browser.newPage({ viewport: { width: 1920, height: 950 } });
  
  await page.goto('http://localhost:5173/#auth-community-checkout');
  await page.waitForTimeout(1000);
  
  const hierarchy = await page.evaluate(() => {
    const back = Array.from(document.querySelectorAll('*')).find(el => el.textContent && el.textContent.trim() === 'Back' || el.textContent.trim().startsWith('Back'));
    const path = [];
    let curr = back;
    while (curr && curr !== document.body) {
      path.push({
        tag: curr.tagName,
        id: curr.id,
        className: curr.className,
        rect: {
          x: curr.getBoundingClientRect().x,
          width: curr.getBoundingClientRect().width,
        },
        style: {
          paddingLeft: window.getComputedStyle(curr).paddingLeft,
          marginLeft: window.getComputedStyle(curr).marginLeft,
          width: window.getComputedStyle(curr).width,
          maxWidth: window.getComputedStyle(curr).maxWidth,
        }
      });
      curr = curr.parentElement;
    }
    return path;
  });
  
  console.log(JSON.stringify(hierarchy, null, 2));
  await page.screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/checkout_1920.png' });
  await browser.close();
})();

