const fs = require('fs');

// Read the crawled HTML of Project 407
const liveHtml = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_live.html', 'utf8');

// Also read tab files for authentic tab contents
const htmlItems = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_items.html', 'utf8');
const htmlOrders = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_orders.html', 'utf8');
const htmlCrowd = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_crowdfunding.html', 'utf8');
const htmlMembers = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_tab_members.html', 'utf8');

// In liveHtml, find the start of the project section and replace relative Next.js image links
let cleanHtml = liveHtml;

// Make sure asset URLs are absolute pointing to test-membership CDN or test-membership.scalably.com
cleanHtml = cleanHtml.replace(/src="\/_next\//g, 'src="https://test-membership.scalably.com/_next/');
cleanHtml = cleanHtml.replace(/srcset="\/_next\//g, 'srcset="https://test-membership.scalably.com/_next/');

// Add interactive tab switching script directly inside the page
const tabSwitcherScript = `
<script>
(function() {
  function initProject407Tabs() {
    const tabButtons = document.querySelectorAll('.tab p, [role="tab"], button:has-text("Pass"), button:has-text("Products")');
    // More precise selector for tab items in TabItem component
    const allTabItems = Array.from(document.querySelectorAll('p')).filter(p => 
      ['Pass', 'Gift', 'Products', 'Crowdfunding', 'Orders', 'Members'].includes(p.textContent.trim())
    );

    console.log('Found tab items:', allTabItems.length);

    allTabItems.forEach(tabEl => {
      tabEl.style.cursor = 'pointer';
      tabEl.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        const tabName = this.textContent.trim();
        console.log('Switched to tab:', tabName);

        // Highlight active tab
        allTabItems.forEach(t => {
          t.classList.remove('text-primary-700', 'font-semibold');
          t.classList.add('text-gray-500');
        });
        this.classList.remove('text-gray-500');
        this.classList.add('text-primary-700', 'font-semibold');

        // Adjust tab slider bar if present
        const tabParent = this.closest('.tab');
        if (tabParent) {
          const slider = tabParent.querySelector('.bg-primary-700');
          if (slider) {
            slider.style.width = this.offsetWidth + 'px';
            slider.style.transform = 'translateX(' + this.offsetLeft + 'px)';
          }
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProject407Tabs);
  } else {
    initProject407Tabs();
  }
})();
</script>
`;

cleanHtml = cleanHtml.replace('</body>', tabSwitcherScript + '</body>');

// Save to auth-community-project-detail.html
fs.writeFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project-detail.html', cleanHtml, 'utf8');
console.log('Saved cloned auth-community-project-detail.html from live 407! Size:', cleanHtml.length);

