const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  await page.goto('http://localhost:5173/#community-147');
  await page.waitForTimeout(1000);

  const sidebarLinks = await page.evaluate(() => {
    const sidebar = document.querySelector('.transition-all.hidden.lg\\:block.group');
    if (!sidebar) return 'No sidebar found';

    const els = Array.from(sidebar.querySelectorAll('*')).filter(el => {
      const text = el.innerText?.trim();
      return text && ['Orders History', 'Order History', 'Review', 'Shop', 'Campaign', 'About Us', 'Member Card Store', 'Wallet'].includes(text);
    });

    return els.map(el => ({
      tag: el.tagName,
      text: el.innerText?.trim(),
      className: el.className,
      outerHtml: el.outerHTML.slice(0, 150),
      parentTag: el.parentElement?.tagName,
      parentClass: el.parentElement?.className,
      parentOuter: el.parentElement?.outerHTML.slice(0, 150)
    }));
  });

  console.log('Sidebar links:', JSON.stringify(sidebarLinks, null, 2));
  await browser.close();
})();

