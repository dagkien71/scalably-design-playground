const fs = require('fs');

const tabs = ['membership', 'voucher', 'items', 'crowdfunding', 'orders', 'members'];
tabs.forEach(t => {
  const p = `C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_394_live_${t}.html`;
  const s = fs.readFileSync(p, 'utf8');
  console.log(`=== ${t} === (${s.length} bytes)`);
  
  // Find cards or items
  const cardMatches = s.match(/<h[1-6][^>]*>([^<]+)<\/h[1-6]>/g) || [];
  console.log('Headings:', cardMatches.slice(0, 5));
});

