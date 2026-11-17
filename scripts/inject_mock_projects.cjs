const fs = require('fs');
const path = require('path');

const targetFile = 'C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project.html';
let html = fs.readFileSync(targetFile, 'utf8');

const emptyRegex = /<div class="flex flex-col items-center text-center">[\s\S]*?<p class="body-large-16 text-\[#777E90\]">No projects found in this community\.<\/p><\/div>/;

if (!emptyRegex.test(html)) {
  console.log('Empty state pattern not matched!');
  process.exit(1);
}

const mockProjectsGrid = `
<div id="projectContainers" class="grid mt-8 gap-6 md:grid-cols-2 xl:grid-cols-3 mb-[50px]">
  <!-- Project Card 1: Tokyo Arena Esports League -->
  <div class="projectCard w-full p-5 rounded-2xl bg-white border border-gray-100 flex flex-col overflow-hidden transition-all duration-200 hover:shadow-xl cursor-pointer group" style="box-shadow: 0px 4px 14px 0px rgba(0,0,0,0.06);">
    <!-- Community Avatar & Title -->
    <div class="flex justify-start gap-4 items-center mb-3">
      <img src="https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/user/blob-1b129a75a45995faed621f10f9257947" alt="Community Avatar" class="projectAvatar rounded-full w-[72px] h-[72px] object-cover border border-gray-200 bg-gray-100 shrink-0 shadow-sm" />
      <div class="flex flex-col justify-center flex-1 min-w-0">
        <h6 class="projectName text-gray-900 text-[18px] font-semibold truncate group-hover:text-blue-600 transition">
          Tokyo Arena Esports League 2026
        </h6>
        <p class="text-start truncate text-[13px] text-gray-500 mt-0.5">
          Group Leader (<span class="text-gray-800 font-medium">@camtu187zz</span>)
        </p>
      </div>
    </div>

    <!-- Members row -->
    <div class="flex items-center justify-between mt-2 mb-2 bg-[#F8FAFF] p-2.5 rounded-xl border border-blue-50/50">
      <div class="flex items-center gap-2">
        <div class="flex -space-x-2">
          <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80" alt="Member" class="w-7 h-7 rounded-full border-2 border-white object-cover" />
          <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80" alt="Member" class="w-7 h-7 rounded-full border-2 border-white object-cover" />
          <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80" alt="Member" class="w-7 h-7 rounded-full border-2 border-white object-cover" />
          <span class="w-7 h-7 rounded-full bg-[#E1EAF8] text-[10px] flex items-center justify-center text-blue-700 font-semibold border-2 border-white">
            +1.2K
          </span>
        </div>
      </div>
      <span class="text-[13px] font-medium text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
        1,248 Members
      </span>
    </div>

    <!-- Description -->
    <div class="text-start text-gray-600 text-[13px] leading-relaxed line-clamp-2 mt-1 min-h-[38px]">
      Official esports arena tournament series in Tokyo. Pass holders receive stage seats, exclusive digital badges, and DAO voting rights.
    </div>

    <div class="w-full h-[1px] bg-gray-100 my-3.5"></div>

    <!-- Stats 3 columns -->
    <div class="grid grid-cols-3 divide-x divide-gray-100 text-center py-1">
      <div class="flex flex-col items-center px-1">
        <h6 class="text-gray-900 text-base font-semibold">5</h6>
        <div class="text-gray-500 text-[11px] font-normal uppercase tracking-wider mt-0.5">Memberships</div>
      </div>
      <div class="flex flex-col items-center px-1">
        <h6 class="text-gray-900 text-base font-semibold">12</h6>
        <div class="text-gray-500 text-[11px] font-normal uppercase tracking-wider mt-0.5">Gifts</div>
      </div>
      <div class="flex flex-col items-center px-1">
        <h6 class="text-gray-900 text-base font-semibold">8</h6>
        <div class="text-gray-500 text-[11px] font-normal uppercase tracking-wider mt-0.5">Items</div>
      </div>
    </div>

    <div class="w-full h-[1px] bg-gray-100 my-3.5"></div>

    <!-- Action Buttons -->
    <div class="flex flex-col gap-2 mt-auto">
      <button class="addItem w-full rounded-xl py-2.5 text-blue-600 bg-[#F2F6FC] hover:bg-blue-50 font-medium text-[13px] border border-[#C9DAF4] transition flex items-center justify-center gap-1.5 cursor-pointer">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
        Add Item
      </button>
      <button class="createMemberCard w-full rounded-xl py-2.5 text-white bg-blue-600 hover:bg-blue-700 font-medium text-[13px] shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"/></svg>
        Create Member Card
      </button>
    </div>
  </div>

  <!-- Project Card 2: Lumaris Coffee & Art Residency -->
  <div class="projectCard w-full p-5 rounded-2xl bg-white border border-gray-100 flex flex-col overflow-hidden transition-all duration-200 hover:shadow-xl cursor-pointer group" style="box-shadow: 0px 4px 14px 0px rgba(0,0,0,0.06);">
    <!-- Community Avatar & Title -->
    <div class="flex justify-start gap-4 items-center mb-3">
      <img src="https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/template/%C3%A2%C2%80%C2%94Pngtree%C3%A2%C2%80%C2%94coffee+preparation+with+an+espresso_19835817-dcffeb6dfec3b264e54764b031a040a1.png" alt="Community Avatar" class="projectAvatar rounded-full w-[72px] h-[72px] object-cover border border-gray-200 bg-gray-100 shrink-0 shadow-sm" />
      <div class="flex flex-col justify-center flex-1 min-w-0">
        <h6 class="projectName text-gray-900 text-[18px] font-semibold truncate group-hover:text-blue-600 transition">
          Lumaris Coffee & Art Residency
        </h6>
        <p class="text-start truncate text-[13px] text-gray-500 mt-0.5">
          Group Leader (<span class="text-gray-800 font-medium">@alex_web3</span>)
        </p>
      </div>
    </div>

    <!-- Members row -->
    <div class="flex items-center justify-between mt-2 mb-2 bg-[#F8FAFF] p-2.5 rounded-xl border border-blue-50/50">
      <div class="flex items-center gap-2">
        <div class="flex -space-x-2">
          <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80" alt="Member" class="w-7 h-7 rounded-full border-2 border-white object-cover" />
          <img src="https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&auto=format&fit=crop&q=80" alt="Member" class="w-7 h-7 rounded-full border-2 border-white object-cover" />
          <span class="w-7 h-7 rounded-full bg-[#E1EAF8] text-[10px] flex items-center justify-center text-blue-700 font-semibold border-2 border-white">
            +860
          </span>
        </div>
      </div>
      <span class="text-[13px] font-medium text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
        864 Members
      </span>
    </div>

    <!-- Description -->
    <div class="text-start text-gray-600 text-[13px] leading-relaxed line-clamp-2 mt-1 min-h-[38px]">
      Artisan specialty coffee collaboration, barista workshop passes, and seasonal single-origin beans delivery for members.
    </div>

    <div class="w-full h-[1px] bg-gray-100 my-3.5"></div>

    <!-- Stats 3 columns -->
    <div class="grid grid-cols-3 divide-x divide-gray-100 text-center py-1">
      <div class="flex flex-col items-center px-1">
        <h6 class="text-gray-900 text-base font-semibold">3</h6>
        <div class="text-gray-500 text-[11px] font-normal uppercase tracking-wider mt-0.5">Memberships</div>
      </div>
      <div class="flex flex-col items-center px-1">
        <h6 class="text-gray-900 text-base font-semibold">6</h6>
        <div class="text-gray-500 text-[11px] font-normal uppercase tracking-wider mt-0.5">Gifts</div>
      </div>
      <div class="flex flex-col items-center px-1">
        <h6 class="text-gray-900 text-base font-semibold">4</h6>
        <div class="text-gray-500 text-[11px] font-normal uppercase tracking-wider mt-0.5">Items</div>
      </div>
    </div>

    <div class="w-full h-[1px] bg-gray-100 my-3.5"></div>

    <!-- Action Buttons -->
    <div class="flex flex-col gap-2 mt-auto">
      <button class="addItem w-full rounded-xl py-2.5 text-blue-600 bg-[#F2F6FC] hover:bg-blue-50 font-medium text-[13px] border border-[#C9DAF4] transition flex items-center justify-center gap-1.5 cursor-pointer">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
        Add Item
      </button>
      <button class="createMemberCard w-full rounded-xl py-2.5 text-white bg-blue-600 hover:bg-blue-700 font-medium text-[13px] shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"/></svg>
        Create Member Card
      </button>
    </div>
  </div>
</div>
`;

html = html.replace(emptyRegex, mockProjectsGrid);
fs.writeFileSync(targetFile, html, 'utf8');
console.log('✓ Injected authentic mock project cards into auth-community-project.html!');

