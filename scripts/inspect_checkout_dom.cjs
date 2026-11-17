const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({ 
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  await page.goto('http://localhost:5173/#auth-community-checkout');
  await page.waitForTimeout(1000);
  
  const details = await page.evaluate(() => {
    const mainBox = document.querySelector('.checkout-not-have-container-bg-white');
    if (!mainBox) return 'No mainBox found';
    
    // Find all direct children or relevant children
    return {
      mainBoxClasses: mainBox.className,
      children: Array.from(mainBox.children).map(c => ({
        tag: c.tagName,
        className: c.className,
        rect: c.getBoundingClientRect(),
        computedStyle: {
          paddingLeft: window.getComputedStyle(c).paddingLeft,
          paddingRight: window.getComputedStyle(c).paddingRight,
          marginLeft: window.getComputedStyle(c).marginLeft,
          marginRight: window.getComputedStyle(c).marginRight,
          width: window.getComputedStyle(c).width,
          maxWidth: window.getComputedStyle(c).maxWidth,
        }
      })),
      twoColRow: (() => {
        const row = document.querySelector('div.flex.flex-col.lg\\:flex-row');
        if (!row) return null;
        return {
          rowRect: row.getBoundingClientRect(),
          col1: row.children[0] ? {
            rect: row.children[0].getBoundingClientRect(),
            className: row.children[0].className,
            cs: {
              width: window.getComputedStyle(row.children[0]).width,
              minWidth: window.getComputedStyle(row.children[0]).minWidth,
              flex: window.getComputedStyle(row.children[0]).flex,
            }
          } : null,
          col2: row.children[1] ? {
            rect: row.children[1].getBoundingClientRect(),
            className: row.children[1].className,
            cs: {
              width: window.getComputedStyle(row.children[1]).width,
              display: window.getComputedStyle(row.children[1]).display,
            }
          } : null
        };
      })()
    };
  });
  
  console.log(JSON.stringify(details, null, 2));
  await browser.close();
})();

