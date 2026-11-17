const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  // 1. Check card detail Back button
  await page.goto('http://localhost:5173/#auth-card-detail');
  await page.waitForTimeout(800);
  const cardBackInfo = await page.evaluate(() => {
    const els = Array.from(document.querySelectorAll('*')).filter(el => el.textContent && el.textContent.toLowerCase().includes('back') && el.children.length === 0);
    return els.map(el => ({
      tag: el.tagName,
      text: el.textContent.trim(),
      className: el.className,
      parentTag: el.parentElement?.tagName,
      parentClass: el.parentElement?.className
    }));
  });
  console.log('Card Back info:', JSON.stringify(cardBackInfo, null, 2));

  // 2. Check Checkout Get Now button
  await page.goto('http://localhost:5173/#auth-community-checkout');
  await page.waitForTimeout(800);
  const checkoutBtnInfo = await page.evaluate(() => {
    const els = Array.from(document.querySelectorAll('*')).filter(el => el.textContent && el.textContent.trim() === 'Get Now');
    return els.map(el => ({
      tag: el.tagName,
      text: el.textContent.trim(),
      className: el.className,
      parentTag: el.parentElement?.tagName,
      parentClass: el.parentElement?.className
    }));
  });
  console.log('Checkout Get Now info:', JSON.stringify(checkoutBtnInfo, null, 2));

  // 3. Check Project Add Item button
  await page.goto('http://localhost:5173/#auth-community-project');
  await page.waitForTimeout(800);
  const projBtnInfo = await page.evaluate(() => {
    const els = Array.from(document.querySelectorAll('*')).filter(el => el.textContent && (el.textContent.includes('Add Item') || el.textContent.includes('Create Member Card')));
    return els.map(el => ({
      tag: el.tagName,
      text: el.textContent.trim(),
      className: el.className,
      parentTag: el.parentElement?.tagName,
      parentClass: el.parentElement?.className
    }));
  });
  console.log('Project buttons info:', JSON.stringify(projBtnInfo, null, 2));

  await browser.close();
})();

