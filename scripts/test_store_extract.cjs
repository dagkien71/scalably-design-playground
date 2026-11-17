const fs = require('fs');
const path = require('path');

const dir = 'C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa';
const storeHtmlRaw = fs.readFileSync(path.join(dir, 'real_live_community_147_default_store.html'), 'utf8');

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

const storeMarker = '<div class="transition-all duration-300 block">';
const storeDiv = extractBalancedDiv(storeHtmlRaw, storeMarker);
console.log('Live Store Div found:', storeDiv ? `length ${storeDiv.content.length}` : 'not found');

