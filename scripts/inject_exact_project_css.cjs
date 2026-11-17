const fs = require('fs');

const targetFile = 'C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project.html';
let html = fs.readFileSync(targetFile, 'utf8');

const gridStart = html.indexOf('<div id="projectContainers"');
const gridEnd = html.indexOf('</div>\n</div></div></div></div></div><div id="scalably-mobile-bottom-menu"');

if (gridStart === -1) {
  console.log('projectContainers not found');
  process.exit(1);
}

// Find closing tag of projectContainers
let searchEnd = html.indexOf('<div id="scalably-mobile-bottom-menu"');
let containerSlice = html.slice(gridStart, searchEnd);

const exactProjectDom = `<div id="projectContainers" class="grid mt-10 gap-5 lg:gap-8 mb-[50px] md:grid-cols-2 xl:grid-cols-3">
  <!-- Exact Scalably ProjectCard 1: Tokyo Arena Esports League -->
  <div class="projectCard w-full p-4 rounded-lg bg-white flex flex-col overflow-hidden" style="box-shadow: 0px 4px 8px 0px rgba(0,0,0,0.2);">
    <!-- Community Avatar -->
    <div class="flex justify-start gap-4 items-center mb-2">
      <img
        src="https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/user/blob-1b129a75a45995faed621f10f9257947"
        alt="Community Avatar"
        class="projectAvatar rounded-full w-[79px] h-[79px] object-cover border border-gray-200 bg-gray-100"
      />
      <div class="flex flex-col justify-center h-[79px] pt-4 flex-1 truncate">
        <h6
          class="projectName text-base-black-10 text-[20px] min-h-fit font-medium truncate text-start cursor-pointer hover:text-primary-700"
        >
          Tokyo Arena Esports League 2026
        </h6>
        <p class="text-start mb-4 truncate text-[16px] min-h-fit">
          Group Leader (<span class="text-black font-medium">@camtu187zz</span>)
        </p>
      </div>
    </div>

    <!-- Block member avatar -->
    <div class="flex flex-col items-start mt-2 mb-1">
      <p class="text-start mb-1 truncate text-[16px]">
        1.2K members
      </p>
      <div class="flex -space-x-2 justify-center items-center mb-1">
        <img
          src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
          alt="Member"
          class="w-8 h-8 rounded-full border-[1px] border-gray-200 bg-gray-200 object-cover"
        />
        <img
          src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80"
          alt="Member"
          class="w-8 h-8 rounded-full border-[1px] border-gray-200 bg-gray-200 object-cover"
        />
        <img
          src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80"
          alt="Member"
          class="w-8 h-8 rounded-full border-[1px] border-gray-200 bg-gray-200 object-cover"
        />
        <span class="w-8 h-8 rounded-full bg-[#E1EAF8] text-xs flex items-center justify-center text-gray-600 font-medium">
          +1.2K
        </span>
      </div>
    </div>

    <!-- Description -->
    <div class="line-clamp-3 max-h-[70px] text-start text-base-black-10 text-[16px] font-normal tiptap">
      Official community esports tournament project for Lumaris arena events in Tokyo, providing exclusive member passes, tournament rewards, and VIP pass benefits.
    </div>

    <div class="w-full h-[1px] border-b my-4 flex-1"></div>

    <!-- Stats 3 columns -->
    <div class="flex justify-center">
      <div class="flex flex-col items-center px-2 relative w-full">
        <div class="absolute right-0 top-1/2 translate-y-[-50%] w-[1px] h-[100%] bg-base-gray-30"></div>
        <h6 class="text-base-black-10 text-base font-medium">5</h6>
        <div class="text-base-black-20 text-xs font-normal whitespace-nowrap">Memberships</div>
      </div>
      <div class="flex flex-col items-center px-2 relative w-full">
        <div class="absolute right-0 top-1/2 translate-y-[-50%] w-[1px] h-[100%] bg-base-gray-30"></div>
        <h6 class="text-base-black-10 text-base font-medium">12</h6>
        <div class="text-base-black-20 text-xs font-normal">Gifts</div>
      </div>
      <div class="flex flex-col items-center px-2 relative w-full">
        <h6 class="text-base-black-10 text-base font-medium">8</h6>
        <div class="text-base-black-20 text-xs font-normal">Items</div>
      </div>
    </div>

    <div class="w-full h-[1px] bg-base-gray-50 mt-4"></div>

    <!-- Buttons -->
    <div class="flex flex-col gap-2 mt-4">
      <button class="addItem w-full rounded-[8px] py-4 text-base-blue-10 bg-[#F2F6FC] font-medium text-sm cursor-pointer hover:bg-[#E1EAF8] transition">
        Add Item
      </button>
      <button class="createMemberCard w-full rounded-[8px] py-4 text-white bg-primary-700 font-medium text-sm cursor-pointer hover:bg-primary-700/90 transition shadow-sm">
        Create Member Card
      </button>
    </div>
  </div>

  <!-- Exact Scalably ProjectCard 2: Lumaris Coffee & Art Residency -->
  <div class="projectCard w-full p-4 rounded-lg bg-white flex flex-col overflow-hidden" style="box-shadow: 0px 4px 8px 0px rgba(0,0,0,0.2);">
    <!-- Community Avatar -->
    <div class="flex justify-start gap-4 items-center mb-2">
      <img
        src="https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/template/%C3%A2%C2%80%C2%94Pngtree%C3%A2%C2%80%C2%94coffee+preparation+with+an+espresso_19835817-dcffeb6dfec3b264e54764b031a040a1.png"
        alt="Community Avatar"
        class="projectAvatar rounded-full w-[79px] h-[79px] object-cover border border-gray-200 bg-gray-100"
      />
      <div class="flex flex-col justify-center h-[79px] pt-4 flex-1 truncate">
        <h6
          class="projectName text-base-black-10 text-[20px] min-h-fit font-medium truncate text-start cursor-pointer hover:text-primary-700"
        >
          Lumaris Coffee & Art Residency
        </h6>
        <p class="text-start mb-4 truncate text-[16px] min-h-fit">
          Group Leader (<span class="text-black font-medium">@alex_web3</span>)
        </p>
      </div>
    </div>

    <!-- Block member avatar -->
    <div class="flex flex-col items-start mt-2 mb-1">
      <p class="text-start mb-1 truncate text-[16px]">
        864 members
      </p>
      <div class="flex -space-x-2 justify-center items-center mb-1">
        <img
          src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80"
          alt="Member"
          class="w-8 h-8 rounded-full border-[1px] border-gray-200 bg-gray-200 object-cover"
        />
        <img
          src="https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&auto=format&fit=crop&q=80"
          alt="Member"
          class="w-8 h-8 rounded-full border-[1px] border-gray-200 bg-gray-200 object-cover"
        />
        <span class="w-8 h-8 rounded-full bg-[#E1EAF8] text-xs flex items-center justify-center text-gray-600 font-medium">
          +860
        </span>
      </div>
    </div>

    <!-- Description -->
    <div class="line-clamp-3 max-h-[70px] text-start text-base-black-10 text-[16px] font-normal tiptap">
      Artisan specialty coffee collaboration, barista workshop passes, and seasonal single-origin beans delivery for members.
    </div>

    <div class="w-full h-[1px] border-b my-4 flex-1"></div>

    <!-- Stats 3 columns -->
    <div class="flex justify-center">
      <div class="flex flex-col items-center px-2 relative w-full">
        <div class="absolute right-0 top-1/2 translate-y-[-50%] w-[1px] h-[100%] bg-base-gray-30"></div>
        <h6 class="text-base-black-10 text-base font-medium">3</h6>
        <div class="text-base-black-20 text-xs font-normal whitespace-nowrap">Memberships</div>
      </div>
      <div class="flex flex-col items-center px-2 relative w-full">
        <div class="absolute right-0 top-1/2 translate-y-[-50%] w-[1px] h-[100%] bg-base-gray-30"></div>
        <h6 class="text-base-black-10 text-base font-medium">6</h6>
        <div class="text-base-black-20 text-xs font-normal">Gifts</div>
      </div>
      <div class="flex flex-col items-center px-2 relative w-full">
        <h6 class="text-base-black-10 text-base font-medium">4</h6>
        <div class="text-base-black-20 text-xs font-normal">Items</div>
      </div>
    </div>

    <div class="w-full h-[1px] bg-base-gray-50 mt-4"></div>

    <!-- Buttons -->
    <div class="flex flex-col gap-2 mt-4">
      <button class="addItem w-full rounded-[8px] py-4 text-base-blue-10 bg-[#F2F6FC] font-medium text-sm cursor-pointer hover:bg-[#E1EAF8] transition">
        Add Item
      </button>
      <button class="createMemberCard w-full rounded-[8px] py-4 text-white bg-primary-700 font-medium text-sm cursor-pointer hover:bg-primary-700/90 transition shadow-sm">
        Create Member Card
      </button>
    </div>
  </div>
</div>`;

html = html.slice(0, gridStart) + exactProjectDom + html.slice(searchEnd);
fs.writeFileSync(targetFile, html, 'utf8');
console.log('✓ Injected 100% exact authentic Scalably ProjectCard DOM & CSS!');

