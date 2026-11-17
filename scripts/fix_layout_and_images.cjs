const fs = require('fs');

const path = 'C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/cloned-pages/auth-community-project-detail.html';
let html = fs.readFileSync(path, 'utf8');

// 1. FIX ALL RELATIVE /_next/ PATHS IN SRCSET, SRC, CSS, ETC.
html = html.replace(/(["'\s,])\/_next\//g, '$1https://test-membership.scalably.com/_next/');
html = html.replace(/src="\/_next\//g, 'src="https://test-membership.scalably.com/_next/');
html = html.replace(/srcset="\/_next\//g, 'srcset="https://test-membership.scalably.com/_next/');

// 2. FIX NESTED BUTTON IN BUTTON (THE GIANT BLUE BOX BUG)
// Transform <button class="itemCard... into <div role="button" tabindex="0" class="itemCard...
// And the closing </button> for itemCard into </div>
html = html.replace(/<button class="itemCard\b([^>]*)>/g, '<div role="button" tabindex="0" class="itemCard$1>');

// Now find all instances of More</button></div></div></div></button> and replace with More</button></div></div></div></div>
html = html.replace(
  />More<\/button><\/div><\/div><\/div><\/button>/g,
  '>More</button></div></div></div></div>'
);

// Also check for other itemCard closing </button>
// If an itemCard ends with </div></div></div></button>, change to </div></div></div></div>
html = html.replace(
  /(<div role="button"[^>]*class="itemCard[\s\S]*?<\/div><\/div><\/div>)<\/button>/g,
  '$1</div>'
);

fs.writeFileSync(path, html, 'utf8');
console.log('Successfully fixed nested buttons and all srcset image paths!');

