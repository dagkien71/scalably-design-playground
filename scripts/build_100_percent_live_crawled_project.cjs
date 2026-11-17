const fs = require('fs');

function cleanTabContent(rawHtml) {
  const pPt3 = rawHtml.indexOf('<div class="pt-3">');
  const pContentAfterTab = rawHtml.indexOf('</div></div></div></div>', pPt3) + '</div></div></div></div>'.length;
  const pEnd = rawHtml.indexOf('<div id="scalably-mobile-bottom-menu"');
  
  let content = rawHtml.substring(pContentAfterTab, pEnd).trim();
  // Strip exactly 6 trailing </div> from the end of the tab content so it nests cleanly inside #container
  for (let i = 0; i < 6; i++) {
    const lastDivIdx = content.lastIndexOf('</div>');
    if (lastDivIdx !== -1 && lastDivIdx >= content.length - 10) {
      content = content.substring(0, lastDivIdx).trim();
    }
  }

  content = content.replace(/src="\/_next\//g, 'src="https://test-membership.scalably.com/_next/');
  content = content.replace(/srcset="\/_next\//g, 'srcset="https://test-membership.scalably.com/_next/');
  return content;
}

const baseDir = 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa';

const htmlPass = fs.readFileSync(`${baseDir}/project_394_live_membership.html`, 'utf8');
const htmlGift = fs.readFileSync(`${baseDir}/project_394_live_voucher.html`, 'utf8');
const htmlItems = fs.readFileSync(`${baseDir}/project_394_live_items.html`, 'utf8');
const htmlCrowd = fs.readFileSync(`${baseDir}/project_394_live_crowdfunding.html`, 'utf8');
const htmlOrders = fs.readFileSync(`${baseDir}/project_394_live_orders.html`, 'utf8');
const htmlMembers = fs.readFileSync(`${baseDir}/project_394_live_members.html`, 'utf8');

const passContent = cleanTabContent(htmlPass);
const giftContent = cleanTabContent(htmlGift);
const itemsContent = cleanTabContent(htmlItems);
const crowdContent = cleanTabContent(htmlCrowd);
const ordersContent = cleanTabContent(htmlOrders);
const membersContent = cleanTabContent(htmlMembers);

// Verify div balance of all 6 100% live crawled tabs
function checkBalance(str, name) {
  let open = 0, close = 0;
  const re = /<\/?div\b[^>]*>/g;
  let m;
  while ((m = re.exec(str)) !== null) {
    if (m[0].startsWith('</div')) close++;
    else if (!m[0].endsWith('/>')) open++;
  }
  console.log(name, 'open:', open, 'close:', close, 'diff:', open - close);
}

checkBalance(passContent, 'Pass');
checkBalance(giftContent, 'Gift');
checkBalance(itemsContent, 'Items');
checkBalance(crowdContent, 'Crowd');
checkBalance(ordersContent, 'Orders');
checkBalance(membersContent, 'Members');

// Base HTML up to TabItem
const pPt3 = htmlPass.indexOf('<div class="pt-3">');
const pContentAfterTab = htmlPass.indexOf('</div></div></div></div>', pPt3) + '</div></div></div></div>'.length;
const pEnd = htmlPass.indexOf('<div id="scalably-mobile-bottom-menu"');

let headAndNav = htmlPass.substring(0, pContentAfterTab);
headAndNav = headAndNav.replace(/src="\/_next\//g, 'src="https://test-membership.scalably.com/_next/');
headAndNav = headAndNav.replace(/srcset="\/_next\//g, 'srcset="https://test-membership.scalably.com/_next/');

let tailAndScripts = htmlPass.substring(pEnd);
tailAndScripts = tailAndScripts.replace(/src="\/_next\//g, 'src="https://test-membership.scalably.com/_next/');
tailAndScripts = tailAndScripts.replace(/srcset="\/_next\//g, 'srcset="https://test-membership.scalably.com/_next/');

// Build 100% crawled page
const fullPage = `
${headAndNav}
<div id="project-407-tabs-wrapper" class="w-full">
  <div id="tab-content-pass" class="project-tab-pane">
    ${passContent}
  </div>
  <div id="tab-content-gift" class="project-tab-pane" style="display: none;">
    ${giftContent}
  </div>
  <div id="tab-content-products" class="project-tab-pane" style="display: none;">
    ${itemsContent}
  </div>
  <div id="tab-content-crowdfunding" class="project-tab-pane" style="display: none;">
    ${crowdContent}
  </div>
  <div id="tab-content-orders" class="project-tab-pane" style="display: none;">
    ${ordersContent}
  </div>
  <div id="tab-content-members" class="project-tab-pane" style="display: none;">
    ${membersContent}
  </div>
</div>
</div></div></div></div></div></div>
${tailAndScripts}
`;

const destPath = 'C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project-detail.html';
fs.writeFileSync(destPath, fullPage, 'utf8');
console.log('Project detail page updated with 100% REAL LIVE CRAWLED HTML & CSS! Total size:', fullPage.length);

