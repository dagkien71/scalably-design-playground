const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({ 
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  await page.goto('http://localhost:5173/#auth-community-checkout');
  await page.waitForTimeout(1500);
  
  const layoutInfo = await page.evaluate(() => {
    const sidebar = document.getElementById('sidebar');
    const orderConf = Array.from(document.querySelectorAll('div')).find(el => el.innerText && el.innerText.includes('Order Confirmation') && el.clientWidth > 200 && el.children.length > 2);
    const orderSumm = Array.from(document.querySelectorAll('div')).find(el => el.innerText && el.innerText.includes('Order Summary') && el.clientWidth > 150 && el.clientWidth < 500);
    const mainContainer = document.querySelector('div[class*="checkout-not-have-container"]');
    
    return {
      windowWidth: window.innerWidth,
      sidebar: sidebar ? { 
        x: sidebar.getBoundingClientRect().x, 
        width: sidebar.getBoundingClientRect().width, 
        pl: window.getComputedStyle(sidebar).paddingLeft 
      } : null,
      mainContainer: mainContainer ? { 
        x: mainContainer.getBoundingClientRect().x, 
        width: mainContainer.getBoundingClientRect().width, 
        pl: window.getComputedStyle(mainContainer).paddingLeft 
      } : null,
      orderConf: orderConf ? { 
        x: orderConf.getBoundingClientRect().x, 
        y: orderConf.getBoundingClientRect().y, 
        width: orderConf.getBoundingClientRect().width, 
        height: orderConf.getBoundingClientRect().height,
        className: orderConf.className
      } : null,
      orderSumm: orderSumm ? { 
        x: orderSumm.getBoundingClientRect().x, 
        y: orderSumm.getBoundingClientRect().y, 
        width: orderSumm.getBoundingClientRect().width, 
        height: orderSumm.getBoundingClientRect().height,
        className: orderSumm.className
      } : null,
    };
  });
  
  console.log(JSON.stringify(layoutInfo, null, 2));
  await page.screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/checkout_desktop_test.png' });
  await browser.close();
})();
