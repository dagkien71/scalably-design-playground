const fs = require('fs');
const path = require('path');

const dir = 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa';
const itemsHtmlRaw = fs.readFileSync(path.join(dir, 'real_live_items_tab_loaded.html'), 'utf8');
const aboutHtmlRaw = fs.readFileSync(path.join(dir, 'real_live_click_about_us.html'), 'utf8');
const baseHtmlRaw = fs.readFileSync(path.join(dir, 'real_live_community_147_default_store.html'), 'utf8');

function extractBalancedDiv(html, startMarker) {
  const startIdx = html.indexOf(startMarker);
  if (startIdx === -1) return null;
  
  let depth = 0;
  let i = startIdx;
  
  while (i < html.length) {
    if (html[i] === '<') {
      const match = html.substring(i).match(/^<\/?([a-zA-Z0-9\-]+)[^>]*>/);
      if (match) {
        const fullTag = match[0];
        const tagName = match[1].toLowerCase();
        const isClosing = fullTag.startsWith('</');
        const isSelfClosing = fullTag.endsWith('/>') || ['img', 'input', 'br', 'hr', 'meta', 'link'].includes(tagName);

        if (tagName === 'div') {
          if (isClosing) {
            depth--;
            if (depth === 0) {
              const endIdx = i + fullTag.length;
              return {
                startIdx,
                endIdx,
                content: html.substring(startIdx, endIdx)
              };
            }
          } else if (!isSelfClosing) {
            depth++;
          }
        }
        i += fullTag.length;
        continue;
      }
    }
    i++;
  }
  return null;
}

// 1. Extract Items Section from itemsHtmlRaw (100% Real Live)
let itemsDiv = extractBalancedDiv(itemsHtmlRaw, '<div id="community-items-section"');
if (!itemsDiv) throw new Error('Items div not found');
let itemsContent = itemsDiv.content;

// 2. Extract About Us Section from aboutHtmlRaw (100% Real Live)
let aboutDiv = extractBalancedDiv(aboutHtmlRaw, '<div class="relative richtext-content-container">');
if (!aboutDiv) throw new Error('About div not found');
let aboutContent = aboutDiv.content;

// 3. Extract Store Section from baseHtmlRaw (100% Real Live)
let storeDiv = extractBalancedDiv(baseHtmlRaw, '<div class="transition-all duration-300 block">');
if (!storeDiv) throw new Error('Store div not found');
let storeContent = storeDiv.content;

console.log('Items content length:', itemsContent.length);
console.log('About content length:', aboutContent.length);
console.log('Store content length:', storeContent.length);

// 4. Locate Tab Bar in baseHtmlRaw
const tabBarMarker = '<div class="relative flex items-center overflow-x-auto no-scrollbar scrollbar-none w-full max-w-full pt-2 border-b border-grayscale-500 mb-4 tab justify-start" style="gap: 8px;">';
const tabBarIdx = baseHtmlRaw.indexOf(tabBarMarker);
if (tabBarIdx === -1) throw new Error('Tab bar marker not found');

const newTabBar = `<div class="relative flex items-center overflow-x-auto no-scrollbar scrollbar-none w-full max-w-full pt-2 border-b border-grayscale-500 mb-4 tab justify-start" style="gap: 8px;">
  <div class="community-tab-bar-indicator absolute bottom-0 bg-primary-700 transition-all duration-300 ease-in-out" style="height: 2px; width: 117px; left: 0px; transform: translateX(0px);"></div>
  <p class="community-tab-item text-sm lg:text-base text-nowrap px-1 sm:px-3 text-center whitespace-nowrap font-medium shrink-0 flex-shrink-0 text-primary-700 hover:text-primary-700 cursor-pointer pb-1 min-w-fit" data-tab-id="community-tab-products" style="width: fit-content;">Product List</p>
  <p class="community-tab-item text-sm lg:text-base text-nowrap px-1 sm:px-3 text-center whitespace-nowrap font-medium shrink-0 flex-shrink-0 text-grayscale-800 hover:text-primary-700 cursor-pointer pb-1 min-w-fit" data-tab-id="community-tab-about" style="width: fit-content;">About Us</p>
  <p class="community-tab-item text-sm lg:text-base text-nowrap px-1 sm:px-3 text-center whitespace-nowrap font-medium shrink-0 flex-shrink-0 text-grayscale-800 hover:text-primary-700 cursor-pointer pb-1 min-w-fit" data-tab-id="community-tab-store" style="width: fit-content;">Member Card Store</p>
</div></div></div></div><div>`;

const tabPanes = `
  <div id="community-tab-products" class="community-tab-pane" style="display: block;">
    ${itemsContent}
  </div>
  <div id="community-tab-about" class="community-tab-pane" style="display: none; padding-top: 1rem;">
    ${aboutContent}
  </div>
  <div id="community-tab-store" class="community-tab-pane" style="display: none;">
    ${storeContent}
  </div>
`;

// In baseHtmlRaw, the store section ends at storeDiv.endIdx
const before = baseHtmlRaw.substring(0, tabBarIdx);
const after = baseHtmlRaw.substring(storeDiv.endIdx);

let updatedHtml = before + newTabBar + tabPanes + after;

// Replace all /_next/ globally
updatedHtml = updatedHtml.replace(/(["'\s,(\\])\/_next\//g, '$1https://test-membership.scalably.com/_next/');

fs.writeFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', updatedHtml, 'utf8');
console.log('Successfully re-assembled auth-community-147.html from clean base with 100% genuine live tabs!');
