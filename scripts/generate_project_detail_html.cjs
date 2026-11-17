const fs = require('fs');

const srcHtml = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project.html', 'utf8');

// The shell starts at 0 and goes up to the start of the project content inside `#sidebar`
const pShellStart = srcHtml.substring(0, 41635);
// The shell ending starts from the bottom floating elements / script
const pShellEnd = srcHtml.substring(107966);

const projectDetailContent = `
<div class="w-[92%] max-w-[1440px] mx-auto relative z-10 theme my-5 pb-12 font-sans">
  <!-- 1. Go Back Button -->
  <div class="mb-4">
    <button id="projectDetailBackBtn" class="flex items-center gap-2 text-[#23262F] hover:text-[#36499B] font-medium text-sm transition-all py-1.5 px-3 rounded-lg hover:bg-gray-100 cursor-pointer">
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
      </svg>
      <span>Back to Projects</span>
    </button>
  </div>

  <!-- 2. Project Header Profile Banner -->
  <div class="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm mb-6">
    <div class="flex flex-col md:flex-row gap-6 justify-between items-start">
      <!-- Avatar & Title -->
      <div class="flex items-center gap-4">
        <img
          src="https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/user/blobs/20241029/95b9d298-50bf-412e-a612-259e8674d6c4.png"
          alt="Tokyo Arena Logo"
          class="w-[79px] h-[79px] rounded-full object-cover border border-gray-200 shadow-sm shrink-0"
        />
        <div>
          <div class="flex items-center gap-2">
            <h1 class="text-xl md:text-2xl font-bold text-[#111827]">Tokyo Arena Esports League</h1>
            <span class="bg-[#DEF7EC] text-[#03543F] text-xs font-semibold px-2.5 py-0.5 rounded-full">Active</span>
          </div>
          <p class="text-sm text-gray-500 mt-1 max-w-[650px] leading-relaxed">
            Official Tokyo Arena Esports League Project. Manage your community membership passes, exclusive merchandise items, gift vouchers, and fan rewards.
          </p>
        </div>
      </div>

      <!-- Stats & Action Buttons -->
      <div class="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-4 md:pt-0">
        <div class="flex items-center gap-5 text-center">
          <div>
            <p class="text-lg font-bold text-[#111827]">12</p>
            <p class="text-xs text-gray-500">Memberships</p>
          </div>
          <div class="w-[1px] h-8 bg-gray-200"></div>
          <div>
            <p class="text-lg font-bold text-[#111827]">4</p>
            <p class="text-xs text-gray-500">Gifts</p>
          </div>
          <div class="w-[1px] h-8 bg-gray-200"></div>
          <div>
            <p class="text-lg font-bold text-[#111827]">8</p>
            <p class="text-xs text-gray-500">Items</p>
          </div>
        </div>

        <div class="flex items-center gap-2 ml-4">
          <button class="flex items-center gap-1.5 border border-[#36499B] text-[#36499B] hover:bg-[#E1EAF8] px-3 py-2 rounded-lg text-sm font-medium transition cursor-pointer">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="8.5" cy="7" r="4"></circle>
              <line x1="20" y1="8" x2="20" y2="14"></line>
              <line x1="23" y1="11" x2="17" y2="11"></line>
            </svg>
            <span class="hidden sm:inline">Invite Member</span>
          </button>
          <button class="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-600 border border-gray-200 transition cursor-pointer">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="1"></circle>
              <circle cx="19" cy="12" r="1"></circle>
              <circle cx="5" cy="12" r="1"></circle>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Members row -->
    <div class="mt-4 pt-4 border-t border-gray-100 flex items-center gap-3">
      <div class="flex -space-x-2 overflow-hidden">
        <img class="inline-block h-7 w-7 rounded-full ring-2 ring-white object-cover" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80" alt="Member">
        <img class="inline-block h-7 w-7 rounded-full ring-2 ring-white object-cover" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80" alt="Member">
        <img class="inline-block h-7 w-7 rounded-full ring-2 ring-white object-cover" src="https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=100&q=80" alt="Member">
        <span class="inline-flex items-center justify-center h-7 w-7 rounded-full ring-2 ring-white bg-[#E1EAF8] text-xs font-medium text-[#36499B]">+1,245</span>
      </div>
      <span class="text-xs text-gray-500 font-medium">1,248 Active Community Members</span>
    </div>
  </div>

  <!-- 3. Navigation Tabs -->
  <div class="flex items-center gap-8 border-b border-gray-200 mb-6 text-sm font-medium overflow-x-auto pb-0.5">
    <button class="pb-3 text-[#36499B] border-b-2 border-[#36499B] font-semibold whitespace-nowrap cursor-pointer">Items & Cards</button>
    <button class="pb-3 text-gray-500 hover:text-gray-700 whitespace-nowrap cursor-pointer">Memberships (12)</button>
    <button class="pb-3 text-gray-500 hover:text-gray-700 whitespace-nowrap cursor-pointer">Gifts (4)</button>
    <button class="pb-3 text-gray-500 hover:text-gray-700 whitespace-nowrap cursor-pointer">Orders</button>
    <button class="pb-3 text-gray-500 hover:text-gray-700 whitespace-nowrap cursor-pointer">Members</button>
    <button class="pb-3 text-gray-500 hover:text-gray-700 whitespace-nowrap cursor-pointer">Crowdfunding</button>
  </div>

  <!-- 4. Search & Filter Bar (Matching Image 3) -->
  <div class="flex items-center justify-between gap-3 mb-6">
    <!-- Search Bar -->
    <div class="relative flex-1">
      <input
        type="text"
        placeholder="Search items, passes, tokens..."
        class="w-full h-11 pl-10 pr-4 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#36499B] focus:ring-1 focus:ring-[#36499B] bg-white transition"
      />
      <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="11" cy="11" r="8"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
      </svg>
    </div>

    <!-- Filter Button (Funnel in Outline Square) -->
    <button class="w-11 h-11 flex items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-600 transition cursor-pointer shrink-0" title="Filter Items">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
      </svg>
    </button>

    <!-- Archive / Box Button (Box in Outline Square) -->
    <button class="w-11 h-11 flex items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-600 transition cursor-pointer shrink-0" title="Archive">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="21 8 21 21 3 21 3 8"></polyline>
        <rect x="1" y="3" width="22" height="5"></rect>
        <line x1="10" y1="12" x2="14" y2="12"></line>
      </svg>
    </button>
  </div>

  <!-- 5. Creator / Group Header (TADA + View All > as in Image 3) -->
  <div class="flex items-center justify-between mb-4">
    <div class="flex items-center gap-3">
      <img
        src="https://api.dicebear.com/7.x/bottts/svg?seed=TADA"
        alt="TADA Avatar"
        class="w-8 h-8 rounded-full border border-gray-200 bg-blue-50 object-cover"
      />
      <span class="font-semibold text-base text-[#111827]">TADA</span>
    </div>
    <button class="flex items-center gap-1 text-[#36499B] hover:text-[#283877] text-sm font-medium transition cursor-pointer">
      <span>View all</span>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="9 18 15 12 9 6"></polyline>
      </svg>
    </button>
  </div>

  <!-- 6. Items & Cards Grid -->
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
    <!-- Card 1: Add New Item Action Card -->
    <div class="addItem flex flex-col items-center justify-center border-2 border-dashed border-[#36499B] rounded-xl bg-[#E1EAF8]/50 hover:bg-[#E1EAF8] transition-all p-6 min-h-[380px] cursor-pointer group">
      <div class="w-12 h-12 rounded-full bg-[#36499B] text-white flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
      </div>
      <p class="font-semibold text-[#36499B] text-base">Add Item</p>
      <p class="text-xs text-gray-500 mt-1 text-center">Create new membership pass, ticket, or merchandise</p>
    </div>

    <!-- Card 2: EXACT Match of User Uploaded Image 3 (Item 01 NewBM01) -->
    <div class="flex flex-col bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      <!-- Media Aspect 3:4 -->
      <div class="relative w-full aspect-[4/3] sm:aspect-[3/4] bg-gray-100 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80"
          alt="Habitat ReStore Furniture & Appliances"
          class="w-full h-full object-cover"
        />
        <div class="absolute top-2.5 right-2.5 bg-black/60 text-white text-[11px] font-medium px-2 py-0.5 rounded-full">
          Physical Item
        </div>
      </div>

      <!-- Content -->
      <div class="p-3.5 flex flex-col flex-1 justify-between">
        <div>
          <div class="flex items-center justify-between gap-2 mb-1">
            <h3 class="text-base font-bold text-[#111827] line-clamp-1">Item 01 NewBM01</h3>
          </div>
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs text-gray-500 font-medium">TADA</span>
            <div class="w-7 h-7 rounded-full bg-[#F0F5FF] flex items-center justify-center text-[#36499B]" title="Talk to Creator / Support">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 18v-6a9 9 0 0 1 18 0v6"></path>
                <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path>
              </svg>
            </div>
          </div>
        </div>

        <!-- Subscription / Status Box -->
        <div class="bg-gray-50 rounded-lg p-3 border border-gray-100 mt-2 space-y-2">
          <p class="text-xs text-gray-600 leading-snug">Subscription is active for 30 days since the subscription date</p>
          <div class="flex items-center justify-between pt-1">
            <span class="bg-[#FEE2E2] text-[#DC2626] text-xs font-semibold px-2.5 py-0.5 rounded-full">Past Due</span>
            <span class="text-sm font-bold text-[#111827]">¥3,500</span>
          </div>
          <button class="w-full mt-2 py-1.5 px-3 border border-[#36499B] text-[#36499B] hover:bg-[#36499B] hover:text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer">
            Pay Now
          </button>
        </div>
      </div>
    </div>

    <!-- Card 3: Tokyo Arena Pro Pass #01 -->
    <div class="flex flex-col bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      <div class="relative w-full aspect-[4/3] sm:aspect-[3/4] bg-gray-100 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80"
          alt="Esports Stage Pass"
          class="w-full h-full object-cover"
        />
        <div class="absolute top-2.5 right-2.5 bg-black/60 text-white text-[11px] font-medium px-2 py-0.5 rounded-full">
          Pass Card
        </div>
      </div>
      <div class="p-3.5 flex flex-col flex-1 justify-between">
        <div>
          <h3 class="text-base font-bold text-[#111827] line-clamp-1 mb-1">Tokyo Arena Pro Pass #01</h3>
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs text-gray-500 font-medium">TADA</span>
            <div class="w-7 h-7 rounded-full bg-[#F0F5FF] flex items-center justify-center text-[#36499B]">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 18v-6a9 9 0 0 1 18 0v6"></path>
                <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path>
              </svg>
            </div>
          </div>
        </div>
        <div class="bg-gray-50 rounded-lg p-3 border border-gray-100 mt-2 space-y-2">
          <p class="text-xs text-gray-600 leading-snug">Full season tournament pass with VIP seat allocation and backstage access</p>
          <div class="flex items-center justify-between pt-1">
            <span class="bg-[#DEF7EC] text-[#03543F] text-xs font-semibold px-2.5 py-0.5 rounded-full">Active</span>
            <span class="text-sm font-bold text-[#111827]">¥12,000</span>
          </div>
          <button class="w-full mt-2 py-1.5 px-3 bg-[#36499B] text-white hover:bg-[#283877] rounded-lg text-xs font-semibold transition-colors cursor-pointer">
            Manage Pass
          </button>
        </div>
      </div>
    </div>

    <!-- Card 4: VIP Lounge Season Pass -->
    <div class="flex flex-col bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      <div class="relative w-full aspect-[4/3] sm:aspect-[3/4] bg-gray-100 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80"
          alt="VIP Lounge"
          class="w-full h-full object-cover"
        />
        <div class="absolute top-2.5 right-2.5 bg-black/60 text-white text-[11px] font-medium px-2 py-0.5 rounded-full">
          VIP Pass
        </div>
      </div>
      <div class="p-3.5 flex flex-col flex-1 justify-between">
        <div>
          <h3 class="text-base font-bold text-[#111827] line-clamp-1 mb-1">VIP Lounge Season Access</h3>
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs text-gray-500 font-medium">TADA</span>
            <div class="w-7 h-7 rounded-full bg-[#F0F5FF] flex items-center justify-center text-[#36499B]">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 18v-6a9 9 0 0 1 18 0v6"></path>
                <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path>
              </svg>
            </div>
          </div>
        </div>
        <div class="bg-gray-50 rounded-lg p-3 border border-gray-100 mt-2 space-y-2">
          <p class="text-xs text-gray-600 leading-snug">Complimentary buffet, beverage service, and player meet & greet privileges</p>
          <div class="flex items-center justify-between pt-1">
            <span class="bg-[#DEF7EC] text-[#03543F] text-xs font-semibold px-2.5 py-0.5 rounded-full">Active</span>
            <span class="text-sm font-bold text-[#111827]">¥45,000</span>
          </div>
          <button class="w-full mt-2 py-1.5 px-3 bg-[#36499B] text-white hover:bg-[#283877] rounded-lg text-xs font-semibold transition-colors cursor-pointer">
            Manage Pass
          </button>
        </div>
      </div>
    </div>
  </div>
</div>
`;

const fullDetailHtml = pShellStart + projectDetailContent + pShellEnd;
fs.writeFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project-detail.html', fullDetailHtml, 'utf8');
console.log('Successfully written auth-community-project-detail.html! Length:', fullDetailHtml.length);

