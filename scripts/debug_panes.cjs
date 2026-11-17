const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  });
  
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:5173/#auth-community-project-detail', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);

  const debugInfo = await page.evaluate(() => {
    const panes = Array.from(document.querySelectorAll('.project-tab-pane')).map(p => ({
      id: p.id,
      display: window.getComputedStyle(p).display,
      height: p.offsetHeight,
      firstElementChild: p.firstElementChild ? p.firstElementChild.tagName : null
    }));
    return { panes };
  });

  console.log('Panes debug:', JSON.stringify(debugInfo, null, 2));

  // Now click Orders
  console.log('Clicking Orders...');
  await page.evaluate(() => {
    const ordersTab = Array.from(document.querySelectorAll('.tab p, p')).find(p => p.textContent.trim() === 'Orders');
    if (ordersTab) ordersTab.click();
  });

  await page.waitForTimeout(500);

  const afterClick = await page.evaluate(() => {
    const panes = Array.from(document.querySelectorAll('.project-tab-pane')).map(p => ({
      id: p.id,
      display: window.getComputedStyle(p).display,
      height: p.offsetHeight,
      inlineStyle: p.style.display
    }));
    return { panes };
  });

  console.log('After click debug:', JSON.stringify(afterClick, null, 2));
  await browser.close();
})();

