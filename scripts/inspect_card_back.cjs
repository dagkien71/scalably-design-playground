const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  await page.goto('http://localhost:5173/#auth-card-detail');
  await page.waitForTimeout(800);
  
  const backButtons = await page.evaluate(() => {
    const all = Array.from(document.querySelectorAll('button, a, div, span'));
    const matched = all.filter(el => {
      const text = el.innerText?.trim();
      return text === 'Back' || (text && text.startsWith('Back')) || el.querySelector('svg')?.innerHTML.includes('d=');
    });
    return matched.slice(0, 10).map(el => ({
      tag: el.tagName,
      text: el.innerText?.trim()?.slice(0, 50),
      className: el.className,
      outerHtml: el.outerHTML.slice(0, 150)
    }));
  });
  
  console.log('Back buttons found:', JSON.stringify(backButtons, null, 2));
  await browser.close();
})();

