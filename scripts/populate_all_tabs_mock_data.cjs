const fs = require('fs');

const path = 'C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project-detail.html';
let html = fs.readFileSync(path, 'utf8');

// 1. UPDATE HEADER STATS
html = html.replace(
  /<div class="flex flex-col gap-2 justify-between items-center"><p>\d+<\/p><p class="text-gray-500 whitespace-nowrap">Passes<\/p><\/div>/,
  '<div class="flex flex-col gap-2 justify-between items-center"><p class="font-bold text-gray-900 text-lg">3</p><p class="text-gray-500 whitespace-nowrap">Passes</p></div>'
);
html = html.replace(
  /<div class="flex flex-col gap-2 justify-between items-center"><p>\d+<\/p><p class="text-gray-500 whitespace-nowrap">Gifts<\/p><\/div>/,
  '<div class="flex flex-col gap-2 justify-between items-center"><p class="font-bold text-gray-900 text-lg">2</p><p class="text-gray-500 whitespace-nowrap">Gifts</p></div>'
);
html = html.replace(
  /<div class="flex flex-col gap-2 justify-between items-center"><p>\d+<\/p><p class="text-gray-500 whitespace-nowrap">Products<\/p><\/div>/,
  '<div class="flex flex-col gap-2 justify-between items-center"><p class="font-bold text-gray-900 text-lg">3</p><p class="text-gray-500 whitespace-nowrap">Products</p></div>'
);
html = html.replace(
  /<p[^>]*>0 Members<\/p>/,
  '<p class="font-medium text-gray-700">5 Members</p>'
);

// 2. MOCK DATA FOR TAB 1: PASS
const mockPassCardsHtml = `
    <!-- Populated Passes Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 pb-8 pt-2">
      <!-- Card 1: Coffee Lover Pass 03 -->
      <div class="card-pass bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between" data-navigate="auth-card-detail">
        <div class="relative w-full aspect-[3/4] bg-neutral-900 overflow-hidden flex items-center justify-center">
          <img src="https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/template/%C3%A2%C2%80%C2%94Pngtree%C3%A2%C2%80%C2%94coffee+preparation+with+an+espresso_19835817-dcffeb6dfec3b264e54764b031a040a1.png" alt="Coffee Lover Pass 03" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
          <div class="absolute top-3 right-3">
            <span class="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-500 text-white shadow-sm">Active</span>
          </div>
        </div>
        <div class="p-4 flex flex-col justify-between flex-1">
          <div>
            <h4 class="text-[16px] font-semibold text-[#111827] group-hover:text-[#36499B] transition-colors truncate" title="Coffee Lover Pass 03">Coffee Lover Pass 03</h4>
            <p class="text-xs text-gray-500 mt-1 line-clamp-2">Exclusive daily brew & discount privileges for community members</p>
          </div>
          <div class="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
            <div>
              <span class="text-[11px] text-gray-400 block uppercase font-medium">Price</span>
              <span class="text-lg font-bold text-emerald-600">Free</span>
            </div>
            <button class="px-3.5 py-1.5 rounded-lg border border-[#36499B] text-[#36499B] text-xs font-medium hover:bg-[#F0F5FF] transition-all">
              View Pass
            </button>
          </div>
        </div>
      </div>

      <!-- Card 2: Alpha Genesis VIP Pass -->
      <div class="card-pass bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between" data-navigate="auth-card-detail">
        <div class="relative w-full aspect-[3/4] bg-neutral-900 overflow-hidden flex items-center justify-center">
          <img src="https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/other/Gemini_Generated_Image_5jxeky5jxeky5jxe-4d858e121589da8c5fe757dc390413eb.png" alt="Alpha Genesis VIP Pass" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
          <div class="absolute top-3 right-3">
            <span class="px-2.5 py-1 text-xs font-semibold rounded-full bg-[#36499B] text-white shadow-sm">VIP Tier</span>
          </div>
        </div>
        <div class="p-4 flex flex-col justify-between flex-1">
          <div>
            <h4 class="text-[16px] font-semibold text-[#111827] group-hover:text-[#36499B] transition-colors truncate" title="Alpha Genesis VIP Pass">Alpha Genesis VIP Pass</h4>
            <p class="text-xs text-gray-500 mt-1 line-clamp-2">Full governance rights & exclusive private channel access</p>
          </div>
          <div class="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
            <div>
              <span class="text-[11px] text-gray-400 block uppercase font-medium">Monthly</span>
              <span class="text-lg font-bold text-gray-900">¥10,000</span>
            </div>
            <button class="px-3.5 py-1.5 rounded-lg bg-[#36499B] text-white text-xs font-medium hover:bg-[#2b3a7c] transition-all">
              Get Pass
            </button>
          </div>
        </div>
      </div>

      <!-- Card 3: Tokyo Arena All-Access Pass -->
      <div class="card-pass bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between" data-navigate="auth-card-detail">
        <div class="relative w-full aspect-[3/4] bg-neutral-900 overflow-hidden flex items-center justify-center">
          <img src="https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/other/kevin-schmid-ftA71vetxuo-unsplash-fc7e83fc2b4198b95c949c3408751f68.jpg" alt="Tokyo Arena All-Access Pass" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
          <div class="absolute top-3 right-3">
            <span class="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-500 text-white shadow-sm">Season 2026</span>
          </div>
        </div>
        <div class="p-4 flex flex-col justify-between flex-1">
          <div>
            <h4 class="text-[16px] font-semibold text-[#111827] group-hover:text-[#36499B] transition-colors truncate" title="Tokyo Arena All-Access Pass">Tokyo Arena All-Access Pass</h4>
            <p class="text-xs text-gray-500 mt-1 line-clamp-2">Guaranteed arena seat reservations & lounge hospitality</p>
          </div>
          <div class="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
            <div>
              <span class="text-[11px] text-gray-400 block uppercase font-medium">Yearly</span>
              <span class="text-lg font-bold text-gray-900">¥25,000</span>
            </div>
            <button class="px-3.5 py-1.5 rounded-lg border border-[#36499B] text-[#36499B] text-xs font-medium hover:bg-[#F0F5FF] transition-all">
              View Pass
            </button>
          </div>
        </div>
      </div>
    </div>
`;

// Replace empty SVG in tab-content-pass
const passStart = html.indexOf('id="tab-content-pass"');
const giftStart = html.indexOf('id="tab-content-gift"');
let passChunk = html.substring(passStart, giftStart);
const passSvgMarker = '<div class="flex flex-col items-center text-center"><svg';
if (passChunk.includes(passSvgMarker)) {
  const topToolbar = passChunk.substring(0, passChunk.indexOf(passSvgMarker));
  passChunk = topToolbar + mockPassCardsHtml + '</div>\n  ';
  html = html.substring(0, passStart) + passChunk + html.substring(giftStart);
}

// 3. MOCK DATA FOR TAB 2: GIFT (VOUCHERS)
const mockGiftCardsHtml = `
    <!-- Populated Gifts Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-5 pb-8 pt-2">
      <!-- Gift 1 -->
      <div class="relative bg-gradient-to-br from-amber-50/70 via-white to-orange-50/70 border border-amber-200/90 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
        <div class="flex items-start justify-between gap-4">
          <div class="flex items-center gap-3.5">
            <div class="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-300 flex items-center justify-center text-amber-600 shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"/></svg>
            </div>
            <div>
              <span class="px-2 py-0.5 text-[11px] font-semibold rounded-md bg-amber-100 text-amber-800 uppercase tracking-wide">Voucher Code</span>
              <h4 class="text-[17px] font-bold text-gray-900 mt-0.5">Welcome Discount ¥1,000</h4>
              <p class="text-xs text-gray-600 mt-0.5">Save ¥1,000 on any store merchandise over ¥3,000</p>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-semibold">Available</span>
        </div>
        <div class="mt-5 pt-4 border-t border-dashed border-amber-200 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <code class="px-2.5 py-1 bg-white border border-gray-200 rounded-md font-mono text-xs font-semibold text-gray-800">SCALABLY-1000</code>
            <span class="text-xs text-gray-500">Expires: 31 Dec 2026</span>
          </div>
          <button class="px-4 py-1.5 rounded-lg bg-[#36499B] text-white text-xs font-semibold hover:bg-[#2b3a7c] transition-all">
            Claim Gift
          </button>
        </div>
      </div>

      <!-- Gift 2 -->
      <div class="relative bg-gradient-to-br from-blue-50/70 via-white to-indigo-50/70 border border-blue-200/90 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
        <div class="flex items-start justify-between gap-4">
          <div class="flex items-center gap-3.5">
            <div class="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-300 flex items-center justify-center text-[#36499B] shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"/></svg>
            </div>
            <div>
              <span class="px-2 py-0.5 text-[11px] font-semibold rounded-md bg-blue-100 text-blue-800 uppercase tracking-wide">Match Day Ticket</span>
              <h4 class="text-[17px] font-bold text-gray-900 mt-0.5">Tokyo Arena Drink & Snack Gift</h4>
              <p class="text-xs text-gray-600 mt-0.5">Complimentary craft beverage set at arena bar</p>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-semibold">Available</span>
        </div>
        <div class="mt-5 pt-4 border-t border-dashed border-blue-200 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <code class="px-2.5 py-1 bg-white border border-gray-200 rounded-md font-mono text-xs font-semibold text-gray-800">ARENA-BEV-2026</code>
            <span class="text-xs text-gray-500">Expires: 15 Jun 2026</span>
          </div>
          <button class="px-4 py-1.5 rounded-lg bg-[#36499B] text-white text-xs font-semibold hover:bg-[#2b3a7c] transition-all">
            Claim Gift
          </button>
        </div>
      </div>
    </div>
`;

// Replace empty SVG in tab-content-gift
const giftStart2 = html.indexOf('id="tab-content-gift"');
const prodStart = html.indexOf('id="tab-content-products"');
let giftChunk = html.substring(giftStart2, prodStart);
const giftSvgMarker = '<div class="flex flex-col items-center text-center"><svg';
if (giftChunk.includes(giftSvgMarker)) {
  const topToolbar = giftChunk.substring(0, giftChunk.indexOf(giftSvgMarker));
  giftChunk = topToolbar + mockGiftCardsHtml + '</div>\n  ';
  html = html.substring(0, giftStart2) + giftChunk + html.substring(prodStart);
}

// 4. MOCK DATA FOR TAB 3: PRODUCTS (Add 2 more cards alongside Item 01 NewBM01)
const additionalProductsHtml = `
          <!-- Card 2: Tokyo Arena Official Jersey -->
          <div class="relative flex-shrink-0 w-[260px] sm:w-[280px] md:w-[300px]">
            <div class="h-full">
              <div class="relative flex flex-col gap-2.5 md:gap-3 w-full justify-between">
                <div class="relative w-full">
                  <div class="w-full relative rounded-[8px] border border-[#E5E7EB] shadow-sm flex flex-col justify-between transition-all duration-200 hover:shadow-md bg-white overflow-hidden shrink-0" style="aspect-ratio: 1000 / 1618;">
                    <div class="relative w-full aspect-[3/4] shrink-0 overflow-hidden bg-black flex items-center justify-center group">
                      <div class="absolute inset-0 cursor-pointer" data-action="go-shop-item-2">
                        <img alt="Tokyo Arena Jersey" loading="lazy" width="600" height="600" class="transition-all duration-700 ease-in-out object-cover w-full h-full group-hover:scale-105" src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=600&q=80">
                      </div>
                    </div>
                    <div class="w-full flex-1 min-h-0 flex flex-col justify-center gap-1 px-3 py-3">
                      <div class="w-full min-w-0 shrink-0 overflow-hidden">
                        <h3 class="w-full min-w-0 block text-[16px] font-semibold text-[#111827] cursor-pointer hover:text-[#36499B] transition-colors leading-[24px] truncate" title="Tokyo Arena 2026 Official Jersey" data-action="go-shop-item-2">
                          Tokyo Arena 2026 Jersey
                        </h3>
                      </div>
                      <div class="flex items-center justify-between gap-1.5 shrink-0">
                        <span class="text-[13px] text-gray-600 truncate block">Lumaris Official</span>
                        <span class="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">In Stock (42)</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="w-full flex flex-col gap-1.5 bg-white rounded-[8px] border border-[#E5E7EB] p-3 shadow-sm">
                  <div class="h-[40px] flex items-center justify-between w-full">
                    <span class="text-xs text-gray-500">Unit Price</span>
                    <span class="text-base font-bold text-gray-900">¥8,500</span>
                  </div>
                  <div class="w-full pt-1.5">
                    <button data-action="go-shop-item-2" class="font-semibold box-border flex items-center justify-center gap-2 border border-primary-700 text-primary-700 hover:bg-primary-50 rounded-lg w-full h-[40px] px-4 text-[14px] transition-all cursor-pointer">
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Card 3: Special Blend Premium Drip Coffee -->
          <div class="relative flex-shrink-0 w-[260px] sm:w-[280px] md:w-[300px]">
            <div class="h-full">
              <div class="relative flex flex-col gap-2.5 md:gap-3 w-full justify-between">
                <div class="relative w-full">
                  <div class="w-full relative rounded-[8px] border border-[#E5E7EB] shadow-sm flex flex-col justify-between transition-all duration-200 hover:shadow-md bg-white overflow-hidden shrink-0" style="aspect-ratio: 1000 / 1618;">
                    <div class="relative w-full aspect-[3/4] shrink-0 overflow-hidden bg-black flex items-center justify-center group">
                      <div class="absolute inset-0 cursor-pointer" data-action="go-shop-item">
                        <img alt="Special Blend Coffee" loading="lazy" width="600" height="600" class="transition-all duration-700 ease-in-out object-cover w-full h-full group-hover:scale-105" src="https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=600&q=80">
                      </div>
                    </div>
                    <div class="w-full flex-1 min-h-0 flex flex-col justify-center gap-1 px-3 py-3">
                      <div class="w-full min-w-0 shrink-0 overflow-hidden">
                        <h3 class="w-full min-w-0 block text-[16px] font-semibold text-[#111827] cursor-pointer hover:text-[#36499B] transition-colors leading-[24px] truncate" title="Special Blend Premium Drip Coffee" data-action="go-shop-item">
                          Special Blend Drip Coffee
                        </h3>
                      </div>
                      <div class="flex items-center justify-between gap-1.5 shrink-0">
                        <span class="text-[13px] text-gray-600 truncate block">Coffee Club</span>
                        <span class="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">In Stock (150)</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="w-full flex flex-col gap-1.5 bg-white rounded-[8px] border border-[#E5E7EB] p-3 shadow-sm">
                  <div class="h-[40px] flex items-center justify-between w-full">
                    <span class="text-xs text-gray-500">Unit Price</span>
                    <span class="text-base font-bold text-gray-900">¥2,200</span>
                  </div>
                  <div class="w-full pt-1.5">
                    <button data-action="go-shop-item" class="font-semibold box-border flex items-center justify-center gap-2 border border-primary-700 text-primary-700 hover:bg-primary-50 rounded-lg w-full h-[40px] px-4 text-[14px] transition-all cursor-pointer">
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
`;

// Insert additional cards after the first card in products
const prodSliderEndMarker = '<!-- Card: Item 01 NewBM01 -->';
const prodSliderIdx = html.indexOf(prodSliderEndMarker);
if (prodSliderIdx !== -1) {
  const insertPoint = html.indexOf('</div>\n          </div>\n        </div>\n      </div>', prodSliderIdx);
  if (insertPoint !== -1) {
    // Already has Item 01, check if additional products are already added
    if (!html.includes('Tokyo Arena 2026 Jersey')) {
      const cardEndIdx = html.indexOf('</div>\n            </div>\n          </div>', prodSliderIdx) + '</div>\n            </div>\n          </div>'.length;
      html = html.substring(0, cardEndIdx) + additionalProductsHtml + html.substring(cardEndIdx);
    }
  }
}

// 5. MOCK DATA FOR TAB 4: CROWDFUNDING
const mockCrowdCardsHtml = `
    <!-- Populated Crowdfunding Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 pb-8 pt-2">
      <div class="bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between" data-navigate="crowdfunding">
        <div class="relative w-full aspect-[16/9] bg-neutral-900 overflow-hidden">
          <img src="https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80" alt="Tokyo Arena Championship" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
          <div class="absolute top-3 right-3">
            <span class="px-3 py-1 rounded-full bg-emerald-500 text-white text-xs font-semibold shadow-sm">In Progress</span>
          </div>
        </div>
        <div class="p-5 flex-1 flex flex-col justify-between">
          <div>
            <h3 class="text-lg font-bold text-gray-900 group-hover:text-[#36499B] transition-colors">
              Lumaris Tokyo Arena Major Championship 2026
            </h3>
            <p class="text-xs text-gray-600 mt-1.5 leading-relaxed line-clamp-2">
              Supporting the staging of Tokyo's premier international esports & gaming arena event with community-curated prize pools.
            </p>
            
            <!-- Progress Bar -->
            <div class="mt-4">
              <div class="flex items-center justify-between text-xs font-semibold mb-1.5">
                <span class="text-[#36499B]">¥2,450,000 JPY Raised</span>
                <span class="text-gray-500">81.6% of ¥3,000,000</span>
              </div>
              <div class="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div class="h-full bg-[#36499B] rounded-full" style="width: 81.6%"></div>
              </div>
            </div>
          </div>

          <div class="mt-5 pt-3.5 border-t border-gray-100 flex items-center justify-between">
            <div class="flex items-center gap-4 text-xs text-gray-600">
              <div><strong class="text-gray-900 text-sm">148</strong> backers</div>
              <div><strong class="text-gray-900 text-sm">14</strong> days left</div>
            </div>
            <button class="px-4 py-2 rounded-lg bg-[#36499B] text-white text-xs font-semibold hover:bg-[#2b3a7c] transition-all">
              Back Campaign
            </button>
          </div>
        </div>
      </div>
    </div>
`;

// Replace empty SVG in tab-content-crowdfunding
const crowdStart = html.indexOf('id="tab-content-crowdfunding"');
const ordersStart = html.indexOf('id="tab-content-orders"');
let crowdChunk = html.substring(crowdStart, ordersStart);
const crowdSvgMarker = '<div class="flex flex-col items-center text-center"><svg';
if (crowdChunk.includes(crowdSvgMarker)) {
  const topToolbar = crowdChunk.substring(0, crowdChunk.indexOf(crowdSvgMarker));
  crowdChunk = topToolbar + mockCrowdCardsHtml + '</div>\n  ';
  html = html.substring(0, crowdStart) + crowdChunk + html.substring(ordersStart);
}

// 6. MOCK DATA FOR TAB 5: ORDERS
const mockOrdersTableHtml = `
    <!-- Populated Orders Table -->
    <div class="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm pb-2">
      <table class="w-full text-left text-sm text-gray-600">
        <thead class="bg-gray-50 text-xs uppercase font-semibold text-gray-700 border-b border-gray-200">
          <tr>
            <th class="py-3.5 px-4">Order ID</th>
            <th class="py-3.5 px-4">Date</th>
            <th class="py-3.5 px-4">Items / Details</th>
            <th class="py-3.5 px-4">Customer</th>
            <th class="py-3.5 px-4">Total</th>
            <th class="py-3.5 px-4">Status</th>
            <th class="py-3.5 px-4 text-right">Action</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <!-- Row 1 -->
          <tr class="hover:bg-gray-50/80 transition-colors">
            <td class="py-4 px-4 font-mono font-medium text-gray-900">#ORD-84920</td>
            <td class="py-4 px-4 text-xs text-gray-500 whitespace-nowrap">16 Nov 2026, 17:42</td>
            <td class="py-4 px-4">
              <div class="flex items-center gap-3">
                <img src="https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/template/image004-696x464-f7600fc5c3ccd45b92b1f3ff07756553.jpg" class="w-10 h-10 rounded-lg object-cover border border-gray-200 shrink-0">
                <div>
                  <div class="font-medium text-gray-900">Item 01 NewBM01</div>
                  <div class="text-xs text-gray-500">Qty: 1 • Monthly Subscription</div>
                </div>
              </div>
            </td>
            <td class="py-4 px-4 text-xs font-medium text-gray-700">camtu187zz@gmail.com</td>
            <td class="py-4 px-4 font-bold text-gray-900 whitespace-nowrap">¥3,500</td>
            <td class="py-4 px-4">
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                Past Due
              </span>
            </td>
            <td class="py-4 px-4 text-right">
              <button data-action="go-shop-item" class="text-xs font-semibold text-[#36499B] hover:underline">
                Manage
              </button>
            </td>
          </tr>

          <!-- Row 2 -->
          <tr class="hover:bg-gray-50/80 transition-colors">
            <td class="py-4 px-4 font-mono font-medium text-gray-900">#ORD-84919</td>
            <td class="py-4 px-4 text-xs text-gray-500 whitespace-nowrap">15 Nov 2026, 14:10</td>
            <td class="py-4 px-4">
              <div class="flex items-center gap-3">
                <img src="https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/template/%C3%A2%C2%80%C2%94Pngtree%C3%A2%C2%80%C2%94coffee+preparation+with+an+espresso_19835817-dcffeb6dfec3b264e54764b031a040a1.png" class="w-10 h-10 rounded-lg object-cover border border-gray-200 shrink-0">
                <div>
                  <div class="font-medium text-gray-900">Coffee Lover Pass 03</div>
                  <div class="text-xs text-gray-500">Qty: 1 • Digital Pass</div>
                </div>
              </div>
            </td>
            <td class="py-4 px-4 text-xs font-medium text-gray-700">jay94284@aminating.com</td>
            <td class="py-4 px-4 font-bold text-emerald-600 whitespace-nowrap">Free</td>
            <td class="py-4 px-4">
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                Completed
              </span>
            </td>
            <td class="py-4 px-4 text-right">
              <button data-navigate="auth-card-detail" class="text-xs font-semibold text-[#36499B] hover:underline">
                View Pass
              </button>
            </td>
          </tr>

          <!-- Row 3 -->
          <tr class="hover:bg-gray-50/80 transition-colors">
            <td class="py-4 px-4 font-mono font-medium text-gray-900">#ORD-84918</td>
            <td class="py-4 px-4 text-xs text-gray-500 whitespace-nowrap">14 Nov 2026, 09:25</td>
            <td class="py-4 px-4">
              <div class="flex items-center gap-3">
                <img src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=600&q=80" class="w-10 h-10 rounded-lg object-cover border border-gray-200 shrink-0">
                <div>
                  <div class="font-medium text-gray-900">Tokyo Arena 2026 Jersey</div>
                  <div class="text-xs text-gray-500">Qty: 1 • Size: L</div>
                </div>
              </div>
            </td>
            <td class="py-4 px-4 text-xs font-medium text-gray-700">lucas@scalably.com</td>
            <td class="py-4 px-4 font-bold text-gray-900 whitespace-nowrap">¥8,500</td>
            <td class="py-4 px-4">
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                Shipped
              </span>
            </td>
            <td class="py-4 px-4 text-right">
              <button data-action="go-shop-item-2" class="text-xs font-semibold text-[#36499B] hover:underline">
                Track
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
`;

// Replace empty SVG in tab-content-orders
const ordersStart2 = html.indexOf('id="tab-content-orders"');
const membersStart = html.indexOf('id="tab-content-members"');
let ordersChunk = html.substring(ordersStart2, membersStart);
const ordersSvgMarker = '<div class="flex flex-col items-center text-center"><svg';
if (ordersChunk.includes(ordersSvgMarker)) {
  const topToolbar = ordersChunk.substring(0, ordersChunk.indexOf(ordersSvgMarker));
  ordersChunk = topToolbar + mockOrdersTableHtml + '</div>\n  ';
  html = html.substring(0, ordersStart2) + ordersChunk + html.substring(membersStart);
}

// 7. MOCK DATA FOR TAB 6: MEMBERS
const mockMembersGridHtml = `
    <!-- Populated Members Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-8 pt-2">
      <!-- Member 1: Cam Tu (Owner) -->
      <div class="bg-white border border-[#E5E7EB] rounded-2xl p-4 shadow-sm hover:shadow-md transition-all flex items-center justify-between">
        <div class="flex items-center gap-3.5">
          <div class="w-12 h-12 rounded-full overflow-hidden border border-gray-200 shrink-0">
            <img src="https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/user/lucas%40scalably-8267381bd97ee6fc009df1ed360e976c.jpg" class="w-full h-full object-cover">
          </div>
          <div>
            <div class="flex items-center gap-1.5">
              <h4 class="font-bold text-gray-900 text-sm">Cam Tu</h4>
              <span class="px-2 py-0.2 text-[10px] font-semibold rounded bg-[#36499B] text-white">Owner</span>
            </div>
            <p class="text-xs text-gray-500 mt-0.5">camtu187zz@gmail.com</p>
            <p class="text-[11px] text-gray-400 mt-0.5">Joined Oct 2025</p>
          </div>
        </div>
        <button class="px-3 py-1 rounded-lg border border-gray-300 text-xs font-medium text-gray-700 hover:bg-gray-50 transition">
          Message
        </button>
      </div>

      <!-- Member 2: TADA -->
      <div class="bg-white border border-[#E5E7EB] rounded-2xl p-4 shadow-sm hover:shadow-md transition-all flex items-center justify-between">
        <div class="flex items-center gap-3.5">
          <div class="w-12 h-12 rounded-full overflow-hidden border border-gray-200 shrink-0">
            <img src="https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/user/blob-70fbf19e27bf88a6d8c366ff403164a6" class="w-full h-full object-cover">
          </div>
          <div>
            <div class="flex items-center gap-1.5">
              <h4 class="font-bold text-gray-900 text-sm">TADA</h4>
              <span class="px-2 py-0.2 text-[10px] font-semibold rounded bg-amber-500 text-white">Seller</span>
            </div>
            <p class="text-xs text-gray-500 mt-0.5">tada_seller@scalably.com</p>
            <p class="text-[11px] text-gray-400 mt-0.5">Joined Nov 2025</p>
          </div>
        </div>
        <button class="px-3 py-1 rounded-lg border border-gray-300 text-xs font-medium text-gray-700 hover:bg-gray-50 transition">
          Message
        </button>
      </div>

      <!-- Member 3: Lucas -->
      <div class="bg-white border border-[#E5E7EB] rounded-2xl p-4 shadow-sm hover:shadow-md transition-all flex items-center justify-between">
        <div class="flex items-center gap-3.5">
          <div class="w-12 h-12 rounded-full overflow-hidden border border-gray-200 shrink-0 bg-blue-100 flex items-center justify-center font-bold text-[#36499B]">
            L
          </div>
          <div>
            <div class="flex items-center gap-1.5">
              <h4 class="font-bold text-gray-900 text-sm">Lucas</h4>
              <span class="px-2 py-0.2 text-[10px] font-semibold rounded bg-indigo-500 text-white">Designer</span>
            </div>
            <p class="text-xs text-gray-500 mt-0.5">lucas@scalably.com</p>
            <p class="text-[11px] text-gray-400 mt-0.5">Joined Dec 2025</p>
          </div>
        </div>
        <button class="px-3 py-1 rounded-lg border border-gray-300 text-xs font-medium text-gray-700 hover:bg-gray-50 transition">
          Message
        </button>
      </div>

      <!-- Member 4: Jay -->
      <div class="bg-white border border-[#E5E7EB] rounded-2xl p-4 shadow-sm hover:shadow-md transition-all flex items-center justify-between">
        <div class="flex items-center gap-3.5">
          <div class="w-12 h-12 rounded-full overflow-hidden border border-gray-200 shrink-0 bg-emerald-100 flex items-center justify-center font-bold text-emerald-700">
            J
          </div>
          <div>
            <div class="flex items-center gap-1.5">
              <h4 class="font-bold text-gray-900 text-sm">Jay</h4>
              <span class="px-2 py-0.2 text-[10px] font-semibold rounded bg-emerald-600 text-white">VIP</span>
            </div>
            <p class="text-xs text-gray-500 mt-0.5">jay94284@aminating.com</p>
            <p class="text-[11px] text-gray-400 mt-0.5">Joined Jan 2026</p>
          </div>
        </div>
        <button class="px-3 py-1 rounded-lg border border-gray-300 text-xs font-medium text-gray-700 hover:bg-gray-50 transition">
          Message
        </button>
      </div>

      <!-- Member 5: TokyoGamer99 -->
      <div class="bg-white border border-[#E5E7EB] rounded-2xl p-4 shadow-sm hover:shadow-md transition-all flex items-center justify-between">
        <div class="flex items-center gap-3.5">
          <div class="w-12 h-12 rounded-full overflow-hidden border border-gray-200 shrink-0 bg-purple-100 flex items-center justify-center font-bold text-purple-700">
            TG
          </div>
          <div>
            <div class="flex items-center gap-1.5">
              <h4 class="font-bold text-gray-900 text-sm">Tokyo Gamer</h4>
              <span class="px-2 py-0.2 text-[10px] font-semibold rounded bg-gray-600 text-white">Member</span>
            </div>
            <p class="text-xs text-gray-500 mt-0.5">tokyogamer99@gmail.com</p>
            <p class="text-[11px] text-gray-400 mt-0.5">Joined Feb 2026</p>
          </div>
        </div>
        <button class="px-3 py-1 rounded-lg border border-gray-300 text-xs font-medium text-gray-700 hover:bg-gray-50 transition">
          Message
        </button>
      </div>
    </div>
`;

// Replace empty SVG in tab-content-members
const membersStart2 = html.indexOf('id="tab-content-members"');
const tabsWrapperEnd = html.indexOf('</div>\n</div></div></div></div></div></div>');
let membersChunk = html.substring(membersStart2, tabsWrapperEnd !== -1 ? tabsWrapperEnd : html.length);
const membersSvgMarker = '<div class="flex flex-col items-center text-center"><div class="max-w-[400px]';
if (membersChunk.includes(membersSvgMarker)) {
  const topToolbar = membersChunk.substring(0, membersChunk.indexOf(membersSvgMarker));
  membersChunk = topToolbar + mockMembersGridHtml + '</div>\n  ';
  html = html.substring(0, membersStart2) + membersChunk + (tabsWrapperEnd !== -1 ? html.substring(tabsWrapperEnd) : '');
}

fs.writeFileSync(path, html, 'utf8');
console.log('All tabs populated with authentic Scalably mock data successfully!');

