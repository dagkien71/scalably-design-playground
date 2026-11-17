const fs = require('fs');
const path = require('path');

const dir = 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa';
const itemsHtml = fs.readFileSync(path.join(dir, 'real_live_items_tab_loaded.html'), 'utf8');
const aboutHtml = fs.readFileSync(path.join(dir, 'real_live_click_about_us.html'), 'utf8');
const commHtml = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-147.html', 'utf8');

function extractBalancedDiv(html, startMarker) {
  const startIdx = html.indexOf(startMarker);
  if (startIdx === -1) return null;
  
  let depth = 0;
  let inTag = false;
  let tag = '';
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

const itemsDiv = extractBalancedDiv(itemsHtml, '<div id="community-items-section"');
console.log('Items Div:', itemsDiv ? `length ${itemsDiv.content.length}` : 'not found');

const aboutDiv = extractBalancedDiv(aboutHtml, '<div class="relative richtext-content-container">');
console.log('About Div:', aboutDiv ? `length ${aboutDiv.content.length}` : 'not found');

// In commHtml, what was the store div?
const commStartIdx = commHtml.indexOf('Member Card  Store</p></div></div></div></div><div>');
console.log('Comm start after tabs:', commStartIdx);

