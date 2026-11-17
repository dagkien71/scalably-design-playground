const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({ 
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  });
  const page = await browser.newPage({ viewport: { width: 1920, height: 950 } });
  
  await page.goto('http://localhost:5173/#auth-community-checkout');
  await page.waitForTimeout(1000);
  
  const info = await page.evaluate(() => {
    const row = document.querySelector('div.flex.flex-col.lg\\:flex-row');
    if (!row) return null;
    return {
      parent: {
        className: row.parentElement?.className,
        rect: row.parentElement?.getBoundingClientRect(),
        style: {
          paddingLeft: window.getComputedStyle(row.parentElement).paddingLeft,
          paddingRight: window.getComputedStyle(row.parentElement).paddingRight,
          marginLeft: window.getComputedStyle(row.parentElement).marginLeft,
          marginRight: window.getComputedStyle(row.parentElement).marginRight,
          maxWidth: window.getComputedStyle(row.parentElement).maxWidth,
        }
      },
      row: {
        className: row.className,
        rect: row.getBoundingClientRect(),
      },
      col1: {
        rect: row.children[0]?.getBoundingClientRect(),
        className: row.children[0]?.className,
      },
      col2: {
        rect: row.children[1]?.getBoundingClientRect(),
        className: row.children[1]?.className,
      }
    };
  });
  
  console.log(JSON.stringify(info, null, 2));
  await browser.close();
})();

