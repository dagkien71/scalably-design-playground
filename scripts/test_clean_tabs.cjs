const fs = require('fs');

function cleanTabContent(rawHtml) {
  const pPt3 = rawHtml.indexOf('<div class="pt-3">');
  const pContentAfterTab = rawHtml.indexOf('</div></div></div></div>', pPt3) + '</div></div></div></div>'.length;
  const pEnd = rawHtml.indexOf('<div id="scalably-mobile-bottom-menu"');
  
  let content = rawHtml.substring(pContentAfterTab, pEnd).trim();
  // Strip exactly 6 trailing </div> from the end of the tab content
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

const htmlPass = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_live.html', 'utf8');
const htmlGift = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_gift.html', 'utf8');
const htmlItems = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_items.html', 'utf8');
const htmlCrowd = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_crowdfunding.html', 'utf8');
const htmlOrders = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_orders.html', 'utf8');
const htmlMembers = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_members.html', 'utf8');

const passContent = cleanTabContent(htmlPass);
const giftContent = cleanTabContent(htmlGift);
const itemsContent = cleanTabContent(htmlItems);
const crowdContent = cleanTabContent(htmlCrowd);
const ordersContent = cleanTabContent(htmlOrders);
const membersContent = cleanTabContent(htmlMembers);

// Verify div balance of cleaned content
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
checkBalance(itemsContent, 'Items');
checkBalance(ordersContent, 'Orders');

