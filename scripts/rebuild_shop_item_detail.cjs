const fs = require('fs');

const srcHtml = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-shop-item-detail.html', 'utf8');

const pContentStart = srcHtml.indexOf('<div class="max-w-[900px] mx-auto w-full">');
const pContentEnd = srcHtml.indexOf('<div class="Toastify">') !== -1 ? srcHtml.indexOf('<div class="Toastify">') : srcHtml.indexOf('<nav aria-label="Bottom navigation"');

console.log('pContentStart:', pContentStart, 'pContentEnd:', pContentEnd);

const shellStart = srcHtml.substring(0, pContentStart);
const shellEnd = srcHtml.substring(pContentEnd);

const shopItemDetailContent = `
<div class="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-4 font-sans">
  <!-- 1. Top Navigation Bar: Back & Seller & Share -->
  <div class="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100">
    <div class="flex items-center gap-3">
      <button id="shopItemBackBtn" class="flex items-center gap-2 text-gray-700 hover:text-[#36499B] font-medium text-sm transition py-1.5 px-2.5 rounded-lg hover:bg-gray-100 cursor-pointer">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        <span class="hidden sm:inline">Back</span>
      </button>

      <div class="h-4 w-[1px] bg-gray-200 hidden sm:block"></div>

      <!-- Seller Info -->
      <div class="flex items-center gap-2">
        <img
          src="https://api.dicebear.com/7.x/bottts/svg?seed=Lumaris"
          alt="Lumaris Store"
          class="w-7 h-7 rounded-full object-cover border border-gray-200"
        />
        <span class="text-xs text-gray-500">Seller:</span>
        <span class="text-sm font-semibold text-[#111827] hover:text-[#36499B] cursor-pointer">Lumaris Coffee & Art Residency</span>
      </div>
    </div>

    <!-- Action Buttons: Contact Seller & Share -->
    <div class="flex items-center gap-2.5">
      <button class="flex items-center gap-1.5 border border-[#36499B] text-[#36499B] hover:bg-[#E1EAF8] px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 18v-6a9 9 0 0 1 18 0v6"></path>
          <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path>
        </svg>
        <span>Contact Seller</span>
      </button>
      <button class="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 hover:bg-gray-100 text-gray-600 transition cursor-pointer" title="Share Item">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="18" cy="5" r="3"></circle>
          <circle cx="6" cy="12" r="3"></circle>
          <circle cx="18" cy="19" r="3"></circle>
          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
          <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
        </svg>
      </button>
    </div>
  </div>

  <!-- 2. Main 2-Column Product Detail Section -->
  <div class="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start w-full mb-12">
    <!-- Left Column: Product Gallery (45%) -->
    <div class="w-full lg:w-[46%] max-w-[540px] shrink-0">
      <!-- Main Featured Image -->
      <div class="w-full aspect-[4/3] sm:aspect-square rounded-2xl overflow-hidden border border-gray-200 bg-gray-50 shadow-sm relative group">
        <img
          id="mainProductImg"
          src="https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80"
          alt="Lumaris Artisanal Coffee Roast"
          class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div class="absolute top-3 left-3 bg-[#36499B] text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm">
          Physical Item
        </div>
        <div class="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-gray-700 text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm">
          In Stock
        </div>
      </div>

      <!-- Thumbnail Strip -->
      <div class="grid grid-cols-4 gap-3 mt-3">
        <div class="aspect-square rounded-xl overflow-hidden border-2 border-[#36499B] cursor-pointer shadow-sm">
          <img src="https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=300&q=80" class="w-full h-full object-cover" alt="Thumbnail 1" />
        </div>
        <div class="aspect-square rounded-xl overflow-hidden border border-gray-200 hover:border-[#36499B] cursor-pointer transition opacity-80 hover:opacity-100">
          <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=300&q=80" class="w-full h-full object-cover" alt="Thumbnail 2" />
        </div>
        <div class="aspect-square rounded-xl overflow-hidden border border-gray-200 hover:border-[#36499B] cursor-pointer transition opacity-80 hover:opacity-100">
          <img src="https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=300&q=80" class="w-full h-full object-cover" alt="Thumbnail 3" />
        </div>
        <div class="aspect-square rounded-xl overflow-hidden border border-gray-200 hover:border-[#36499B] cursor-pointer transition opacity-80 hover:opacity-100">
          <img src="https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=300&q=80" class="w-full h-full object-cover" alt="Thumbnail 4" />
        </div>
      </div>
    </div>

    <!-- Right Column: Product Information & Purchase Box (54%) -->
    <div class="w-full lg:w-[54%] flex flex-col justify-between">
      <div>
        <!-- Badges -->
        <div class="flex items-center gap-2 mb-2">
          <span class="bg-[#E1EAF8] text-[#36499B] text-xs font-semibold px-2.5 py-0.5 rounded-full">Artisanal Roast</span>
          <span class="bg-gray-100 text-gray-600 text-xs font-medium px-2.5 py-0.5 rounded-full">Community Exclusive</span>
        </div>

        <!-- Product Name -->
        <h1 id="itemName" class="text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight mb-2">
          Lumaris Artisanal Coffee Roast & Ceramic Mug Set
        </h1>

        <!-- Short Subtitle -->
        <p class="text-sm text-gray-500 leading-relaxed mb-5">
          Single-origin ethical whole beans paired with an exclusive handcrafted ceramic mug designed by Tokyo artists.
        </p>

        <!-- Price & Purchase Box -->
        <div class="bg-gradient-to-br from-[#F8FAFC] to-[#F1F5F9] border border-gray-200 rounded-2xl p-5 mb-6 shadow-sm">
          <div class="flex items-baseline gap-2 mb-1">
            <span class="text-3xl font-extrabold text-[#36499B]">¥3,500</span>
            <span class="text-sm font-normal text-gray-500">(Tax Included)</span>
          </div>
          <p class="text-xs text-green-700 font-medium mb-4">✓ Free shipping on orders over ¥5,000 for verified members</p>

          <hr class="border-gray-200 mb-4" />

          <!-- Stock & Attribute Table -->
          <div class="space-y-2 text-xs sm:text-sm mb-5">
            <div class="flex justify-between py-1 border-b border-gray-200/60">
              <span class="text-gray-500">Available Stock</span>
              <span class="font-semibold text-gray-900">97 units</span>
            </div>
            <div class="flex justify-between py-1 border-b border-gray-200/60">
              <span class="text-gray-500">Origin / Roaster</span>
              <span class="font-semibold text-gray-900">Shibuya Studio, Tokyo</span>
            </div>
            <div class="flex justify-between py-1">
              <span class="text-gray-500">Estimated Delivery</span>
              <span class="font-semibold text-gray-900">3 - 5 Business Days</span>
            </div>
          </div>

          <!-- Quantity Stepper & Buy Button -->
          <div class="flex flex-col sm:flex-row gap-3 items-center">
            <!-- Quantity Counter -->
            <div class="flex items-center border border-gray-300 rounded-xl bg-white p-1 w-full sm:w-auto justify-between sm:justify-start">
              <button class="w-9 h-9 flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded-lg text-lg font-bold transition cursor-pointer">-</button>
              <span class="w-12 text-center font-bold text-sm text-[#111827]">1</span>
              <button class="w-9 h-9 flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded-lg text-lg font-bold transition cursor-pointer">+</button>
            </div>

            <!-- Get Now / Buy Now Button -->
            <button
              id="shopBuyNowBtn"
              class="w-full flex-1 py-3.5 px-6 bg-[#36499B] hover:bg-[#283877] text-white rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <path d="M16 10a4 4 0 0 1-8 0"></path>
              </svg>
              <span>Get Now</span>
            </button>
          </div>
        </div>

        <!-- Guarantee Row -->
        <div class="grid grid-cols-3 gap-2 text-center text-xs text-gray-500">
          <div class="p-2 rounded-lg bg-gray-50 border border-gray-100">
            <p class="font-bold text-gray-800">100% Authentic</p>
            <p class="text-[11px] text-gray-400 mt-0.5">Direct from roastery</p>
          </div>
          <div class="p-2 rounded-lg bg-gray-50 border border-gray-100">
            <p class="font-bold text-gray-800">Fast Shipping</p>
            <p class="text-[11px] text-gray-400 mt-0.5">Express Japan Post</p>
          </div>
          <div class="p-2 rounded-lg bg-gray-50 border border-gray-100">
            <p class="font-bold text-gray-800">Member Rewards</p>
            <p class="text-[11px] text-gray-400 mt-0.5">+150 Community pts</p>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 3. Bottom Information Tabs -->
  <div class="border-t border-gray-200 pt-8">
    <div class="flex items-center gap-8 border-b border-gray-200 mb-6 text-sm font-medium overflow-x-auto pb-0.5">
      <button class="pb-3 text-[#36499B] border-b-2 border-[#36499B] font-semibold whitespace-nowrap cursor-pointer">Description</button>
      <button class="pb-3 text-gray-500 hover:text-gray-700 whitespace-nowrap cursor-pointer">Shipping & Policies</button>
      <button class="pb-3 text-gray-500 hover:text-gray-700 whitespace-nowrap cursor-pointer">Reviews (4.9 ★)</button>
      <button class="pb-3 text-gray-500 hover:text-gray-700 whitespace-nowrap cursor-pointer">Blockchain Data</button>
    </div>

    <!-- Description Body -->
    <div class="prose max-w-none text-gray-600 text-sm leading-relaxed space-y-4">
      <p>
        The <strong>Lumaris Artisanal Coffee Roast & Ceramic Mug Set</strong> is created exclusively for members of the Lumaris Community. Each batch is roasted in limited runs by master roasters in Tokyo, ensuring rich floral and caramel tasting notes.
      </p>
      <h3 class="text-base font-bold text-gray-900 mt-4">Package Includes:</h3>
      <ul class="list-disc pl-5 space-y-1">
        <li>1x 250g Whole Bean Specialty Coffee (Single Origin, Altitude 1,850m)</li>
        <li>1x Handcrafted Stoneware Ceramic Mug with Matte Indigo Glaze (320ml)</li>
        <li>1x Serialized Verification Certificate with On-Chain Authenticity Hash</li>
        <li>Digital membership token unlock in My Wallet</li>
      </ul>
      <h3 class="text-base font-bold text-gray-900 mt-4">Storage & Care:</h3>
      <p>
        Store coffee beans in a cool, dry place away from direct sunlight. The ceramic mug is microwave and dishwasher safe, though hand-washing is recommended to preserve the custom hand-stamped seal.
      </p>
    </div>
  </div>
</div>
`;

const fullHtml = shellStart + shopItemDetailContent + shellEnd;
fs.writeFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-shop-item-detail.html', fullHtml, 'utf8');
console.log('Successfully written auth-shop-item-detail.html! Length:', fullHtml.length);

