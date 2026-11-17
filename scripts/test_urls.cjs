const https = require('https');

const candidateUrls = [
  // Shop & Item detail
  'https://test-membership.scalably.com/en/community/147',
  'https://test-membership.scalably.com/en/community/147/about-us',
  'https://test-membership.scalably.com/en/community/147/item/1',
  'https://test-membership.scalably.com/en/community/147/item/2',
  'https://test-membership.scalably.com/en/community/147/item/1502',
  'https://test-membership.scalably.com/en/community/147/order-history',
  'https://test-membership.scalably.com/en/community/147/orders',
  
  // Projects & Crowdfunding
  'https://test-membership.scalably.com/en/community/147/project',
  'https://test-membership.scalably.com/en/community/147/crowdfunding/1',
  'https://test-membership.scalably.com/en/community/147/crowdfunding/2',
  'https://test-membership.scalably.com/en/community/147/campaign-management',
  
  // Invites
  'https://test-membership.scalably.com/en/community/147/invites',
  'https://test-membership.scalably.com/en/invite/ant',
  'https://test-membership.scalably.com/en/invite/lumaris',
  'https://test-membership.scalably.com/en/lumaris/invite',
  'https://test-membership.scalably.com/en/invitation',
  
  // Reviews
  'https://test-membership.scalably.com/en/community/147/review',
  'https://test-membership.scalably.com/en/community/147/review/shop/1'
];

async function checkUrl(url) {
  return new Promise((resolve) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      resolve({ url, statusCode: res.statusCode, location: res.headers.location });
    }).on('error', (err) => {
      resolve({ url, error: err.message });
    });
  });
}

async function run() {
  for (const url of candidateUrls) {
    const result = await checkUrl(url);
    console.log(`${result.statusCode || 'ERR'} -> ${url} ${result.location ? '(Redirect: ' + result.location + ')' : ''}`);
  }
}

run();

