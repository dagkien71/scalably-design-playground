const fs = require('fs');

function extractTabContent(html) {
  const pPt3 = html.indexOf('<div class="pt-3">');
  const pContentAfterTab = html.indexOf('</div></div></div></div>', pPt3);
  const pEnd = html.indexOf('<div id="scalably-mobile-bottom-menu"');
  if (pContentAfterTab !== -1 && pEnd !== -1) {
    let raw = html.substring(pContentAfterTab + '</div></div></div></div>'.length, pEnd);
    raw = raw.replace(/src="\/_next\//g, 'src="https://test-membership.scalably.com/_next/');
    raw = raw.replace(/srcset="\/_next\//g, 'srcset="https://test-membership.scalably.com/_next/');
    return raw;
  }
  return '';
}

const htmlPass = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_live.html', 'utf8');
const htmlGift = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_gift.html', 'utf8');
const htmlItems = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_items.html', 'utf8');
const htmlCrowd = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_crowdfunding.html', 'utf8');
const htmlOrders = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_orders.html', 'utf8');
const htmlMembers = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_members.html', 'utf8');

const passContent = extractTabContent(htmlPass);
const giftContent = extractTabContent(htmlGift);
const itemsContent = extractTabContent(htmlItems);
const crowdContent = extractTabContent(htmlCrowd);
const ordersContent = extractTabContent(htmlOrders);
const membersContent = extractTabContent(htmlMembers);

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

// Wrap each tab in a toggled container
const combinedTabs = `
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
`;

// Script for interactive tab switching
const tabInteractiveScript = `
<script>
(function() {
  function setupTabs() {
    const tabMap = {
      'Pass': 'tab-content-pass',
      'Gift': 'tab-content-gift',
      'Products': 'tab-content-products',
      'Crowdfunding': 'tab-content-crowdfunding',
      'Orders': 'tab-content-orders',
      'Members': 'tab-content-members'
    };

    const allTabs = Array.from(document.querySelectorAll('p')).filter(p => tabMap[p.textContent.trim()]);
    console.log('Setup tabs found:', allTabs.length);

    allTabs.forEach(tabEl => {
      tabEl.style.cursor = 'pointer';
      tabEl.onclick = function(e) {
        e.preventDefault();
        e.stopPropagation();
        const name = this.textContent.trim();
        const targetId = tabMap[name];
        if (!targetId) return;

        // Hide all panes
        document.querySelectorAll('.project-tab-pane').forEach(pane => {
          pane.style.display = 'none';
        });

        // Show target pane
        const targetPane = document.getElementById(targetId);
        if (targetPane) targetPane.style.display = 'block';

        // Update active class on tab labels
        allTabs.forEach(t => {
          t.classList.remove('text-primary-700', 'font-semibold');
          t.classList.add('text-grayscale-800');
        });
        this.classList.remove('text-grayscale-800');
        this.classList.add('text-primary-700', 'font-semibold');

        // Move active indicator bar
        const tabContainer = this.closest('.tab');
        if (tabContainer) {
          const bar = tabContainer.querySelector('.bg-primary-700');
          if (bar) {
            bar.style.width = this.offsetWidth + 'px';
            bar.style.transform = 'translateX(' + this.offsetLeft + 'px)';
          }
        }
      };
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupTabs);
  } else {
    setupTabs();
  }
})();
</script>
`;

const finalHtml = headAndNav + combinedTabs + tailAndScripts.replace('</body>', tabInteractiveScript + '</body>');

fs.writeFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project-detail.html', finalHtml, 'utf8');
console.log('Successfully generated full interactive project 407 page! Size:', finalHtml.length);

