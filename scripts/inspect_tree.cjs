const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({ 
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  });
  const page = await browser.newPage({ viewport: { width: 1920, height: 950 } });
  
  await page.goto('http://localhost:5173/#auth-community-checkout');
  await page.waitForTimeout(1000);
  
  const structure = await page.evaluate(() => {
    const next = document.getElementById('__next');
    function getTree(el, depth = 0) {
      if (depth > 6) return null;
      return {
        tag: el.tagName,
        id: el.id,
        className: el.className,
        rect: {
          x: Math.round(el.getBoundingClientRect().x),
          y: Math.round(el.getBoundingClientRect().y),
          w: Math.round(el.getBoundingClientRect().width),
          h: Math.round(el.getBoundingClientRect().height),
        },
        children: Array.from(el.children).map(c => getTree(c, depth + 1))
      };
    }
    return getTree(next);
  });
  
  console.log(JSON.stringify(structure, null, 2));
  await browser.close();
})();

