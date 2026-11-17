const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true
  });
  const context = await browser.newContext();
  const page = await context.newPage();

  // Login
  console.log('Logging in...');
  await page.goto('https://test-membership.scalably.com/en/login', { waitUntil: 'networkidle' });
  await page.fill('input[type="email"]', 'camtu187zz@gmail.com');
  await page.fill('input[type="password"]', 'Scablyapp123@');
  await page.click('button:has-text("Login")');
  await page.waitForNavigation({ waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(3000);

  // Navigate to Community 147 Projects tab
  console.log('Navigating to Community 147 projects...');
  await page.goto('https://test-membership.scalably.com/en/community/147?tab=projects', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);

  // Extract all project links and titles
  const projects = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll('a[href*="/project/"], div[data-project-id]'));
    return links.map(el => ({
      href: el.getAttribute('href'),
      text: el.innerText?.trim()
    }));
  });
  console.log('Found projects:', projects);

  // Also check all links on page
  const allLinks = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('a')).map(a => a.href).filter(h => h.includes('project'));
  });
  console.log('All project links:', allLinks);

  await page.screenshot({ path: 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/community_147_projects_tab.png' });

  await browser.close();
})();

