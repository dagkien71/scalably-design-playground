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
let itemsContent = cleanTabContent(htmlItems);
const crowdContent = cleanTabContent(htmlCrowd);
const ordersContent = cleanTabContent(htmlOrders);
const membersContent = cleanTabContent(htmlMembers);

// Inject mock product card into itemsContent
const mockCardHtml = `
    <!-- Populated Products View with Mock Data -->
    <div class="w-full">
      <!-- Group / Creator Section Header -->
      <div class="flex justify-between items-center mb-4 mt-2">
        <div class="flex items-center gap-3">
          <div class="flex justify-center items-center size-10 min-h-[40px] min-w-[40px] max-h-[40px] max-w-[40px] shrink-0 aspect-square overflow-hidden rounded-full border border-gray-200 bg-gray-100 object-cover">
            <img alt="TADA" loading="lazy" width="100" height="100" class="object-cover w-full h-full" src="https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/user/lucas%40scalably-8267381bd97ee6fc009df1ed360e976c.jpg">
          </div>
          <h3 class="text-base font-semibold text-gray-900 truncate">TADA</h3>
        </div>
        <div class="flex items-center gap-4 flex-shrink-0">
          <button class="flex items-center justify-center gap-1.5 text-base-blue-30 hover:text-base-blue-10 text-sm font-normal cursor-pointer">
            <span class="text-[#36499B] font-medium">View all</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" class="text-[#36499B]"><path stroke="#36499B" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="m8 5 6 6-6 6"/></svg>
          </button>
        </div>
      </div>

      <!-- Product Cards Grid / Horizontal Slider -->
      <div class="relative">
        <div class="flex gap-4 overflow-x-auto pb-4 scrollbar-hide items-start">
          <!-- Card: Item 01 NewBM01 -->
          <div class="relative flex-shrink-0 w-[260px] sm:w-[280px] md:w-[300px]">
            <div class="h-full">
              <div class="relative flex flex-col gap-2.5 md:gap-3 w-full justify-between">
                <div class="relative w-full">
                  <div class="w-full relative rounded-[8px] border border-[#E5E7EB] shadow-sm flex flex-col justify-between transition-all duration-200 hover:shadow-md bg-white overflow-hidden shrink-0" style="aspect-ratio: 1000 / 1618;">
                    <!-- Image -->
                    <div class="relative w-full aspect-[3/4] shrink-0 overflow-hidden bg-black flex items-center justify-center group">
                      <div class="absolute inset-0 cursor-pointer" data-action="go-shop-item">
                        <div class="overflow-hidden flex justify-center items-center object-cover bg-black w-full h-full cursor-pointer transition-transform duration-300 group-hover:scale-105">
                          <img alt="Item 01 NewBM01" loading="lazy" width="1000" height="1000" class="transition-all duration-700 ease-in-out grow-0 shrink-0 object-cover w-full h-full" src="https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/template/image004-696x464-f7600fc5c3ccd45b92b1f3ff07756553.jpg">
                        </div>
                      </div>
                    </div>
                    <!-- Details -->
                    <div class="w-full flex-1 min-h-0 flex flex-col justify-center gap-1 px-3 py-3">
                      <div class="w-full min-w-0 shrink-0 overflow-hidden">
                        <h3 class="w-full min-w-0 block text-[16px] font-semibold text-[#111827] cursor-pointer hover:text-[#36499B] transition-colors leading-[24px] truncate" title="Item 01 NewBM01" data-action="go-shop-item">
                          Item 01 NewBM01
                        </h3>
                      </div>
                      <div class="flex items-center justify-between gap-1.5 shrink-0">
                        <div class="flex-1 min-w-0 overflow-hidden text-gray-600 text-[12px] leading-[20px]">
                          <span class="text-[13px] text-gray-600 truncate block" title="TADA">TADA</span>
                        </div>
                        <button type="button" class="size-8 w-[32px] h-[32px] rounded-full bg-[#F0F5FF] hover:bg-[#E1EAF8] active:scale-95 transition-all flex items-center justify-center shrink-0 ml-1 cursor-pointer" title="Talk to Seller">
                          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none"><path fill="#36499B" stroke="#36499B" stroke-width="0.5" d="M5.136 16.933H3.864a1.85 1.85 0 0 1-1.848-1.846v-3.272a1.85 1.85 0 0 1 1.846-1.847h1.272a.384.384 0 0 1 .384.384v6.197a.384.384 0 0 1-.382.384Zm-1.272-6.197a1.08 1.08 0 0 0-1.08 1.079v3.272a1.08 1.08 0 0 0 1.078 1.078h.888v-5.429z"></path><path fill="#36499B" stroke="#36499B" stroke-width="0.5" d="M6.775 16.933h-1.64a.384.384 0 0 1-.383-.384v-6.197a.384.384 0 0 1 .384-.384h1.64a.384.384 0 0 1 .384.384v6.197a.384.384 0 0 1-.385.384Zm-1.256-.768h.872v-5.429H5.52zM20.138 16.933h-1.272a.384.384 0 0 1-.384-.384v-6.197a.384.384 0 0 1 .384-.384h1.272a1.85 1.85 0 0 1 1.846 1.847v3.272a1.85 1.85 0 0 1-1.846 1.846Zm-.888-.768h.888a1.08 1.08 0 0 0 1.078-1.078v-3.272a1.08 1.08 0 0 0-1.078-1.079h-.888z"></path><path fill="#36499B" stroke="#36499B" stroke-width="0.5" d="M18.865 16.933h-1.64a.384.384 0 0 1-.384-.384v-6.197a.384.384 0 0 1 .384-.384h1.64a.384.384 0 0 1 .384.384v6.197a.384.384 0 0 1-.384.384Zm-1.256-.768h.872v-5.429h-.872z"></path><path fill="#36499B" stroke="#36499B" stroke-width="0.5" d="M19.865 10.736h-1.85a.384.384 0 0 1-.385-.384c0-3.032-2.467-5.5-5.5-5.5a5.506 5.506 0 0 0-5.498 5.5.384.384 0 0 1-.384.384H4.397a.384.384 0 0 1-.384-.384 8.118 8.118 0 1 1 16.236 0 .384.384 0 0 1-.384.384Zm-1.478-.768h1.084a7.35 7.35 0 0 0-14.68 0h1.084a6.275 6.275 0 0 1 6.256-5.883 6.275 6.275 0 0 1 6.256 5.883ZM13.488 20.622a.384.384 0 0 1-.042-.765c4.36-.485 5.038-3.36 5.044-3.39a.384.384 0 0 1 .75.165c-.008.037-.204.9-1.02 1.822a5.9 5.9 0 0 1-1.741 1.33c-.842.43-1.834.712-2.95.836z"></path><path fill="#36499B" stroke="#36499B" stroke-width="0.5" d="M12.419 21.766h-.576a1.455 1.455 0 1 1 0-2.91h.576a1.455 1.455 0 1 1 0 2.91Zm-.576-2.143a.687.687 0 1 0 0 1.375h.576a.687.687 0 1 0 0-1.375z"></path></svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Subscription info & Status Card -->
                <div class="w-full flex flex-col gap-1.5 bg-white rounded-[8px] border border-[#E5E7EB] p-3 shadow-sm">
                  <div class="h-[40px] flex flex-col justify-center w-full">
                    <div class="h-[40px] flex items-center justify-center text-center w-full">
                      <p class="text-[#374151] text-[12px] leading-[18px] font-normal">Subscription is active for 30 days since the subscription date</p>
                    </div>
                  </div>
                  <div class="flex items-center justify-end gap-2 pt-2 border-t border-gray-100 w-full">
                    <div class="flex items-center justify-end">
                      <div class="flex items-center">
                        <span class="text-xs rounded-full font-medium capitalize px-2.5 py-1 rounded-xl text-red-600 bg-red-100">Past Due</span>
                      </div>
                    </div>
                  </div>
                  <div class="w-full pt-1.5">
                    <button data-action="go-shop-item" class="font-semibold box-border opacity-90 hover:opacity-100 focus:outline-none flex items-center justify-center gap-3 py-2 border px-6 hover:!bg-primary-200 border-primary-700 text-primary-700 rounded-lg w-full h-[40px] md:h-[44px] px-4 text-[14px] transition-all cursor-pointer">
                      Retry Payment
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
`;

// Replace empty SVG in itemsContent with mockCardHtml
const emptySvgMarker = '<div class="flex flex-col items-center text-center"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 561"';
if (itemsContent.includes(emptySvgMarker)) {
  const topToolbar = itemsContent.substring(0, itemsContent.indexOf(emptySvgMarker));
  itemsContent = topToolbar + mockCardHtml;
}

// Base HTML up to TabItem
const pPt3 = htmlPass.indexOf('<div class="pt-3">');
const pContentAfterTab = htmlPass.indexOf('</div></div></div></div>', pPt3) + '</div></div></div></div>'.length;
const pEnd = htmlPass.indexOf('<div id="scalably-mobile-bottom-menu"');

let headAndNav = htmlPass.substring(0, pContentAfterTab);
headAndNav = headAndNav.replace(/src="\/_next\//g, 'src="https://test-membership.scalably.com/_next/');
headAndNav = headAndNav.replace(/srcset="\/_next\//g, 'srcset="https://test-membership.scalably.com/_next/');

// Update 0 Products to 1 Products in stats
headAndNav = headAndNav.replace(
  '<div class="flex flex-col gap-2 justify-between items-center"><p>0</p><p class="text-gray-500 whitespace-nowrap">Products</p></div>',
  '<div class="flex flex-col gap-2 justify-between items-center"><p>1</p><p class="text-gray-500 whitespace-nowrap">Products</p></div>'
);

let tailAndScripts = htmlPass.substring(pEnd);
tailAndScripts = tailAndScripts.replace(/src="\/_next\//g, 'src="https://test-membership.scalably.com/_next/');
tailAndScripts = tailAndScripts.replace(/srcset="\/_next\//g, 'srcset="https://test-membership.scalably.com/_next/');

// Wrap each tab cleanly. Then add exactly 6 closing </div> tags to close container and sidebar before tail!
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

fs.writeFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project-detail.html', fullPage, 'utf8');
console.log('Project 407 detail page rebuilt with perfect div balance and mock item!');

