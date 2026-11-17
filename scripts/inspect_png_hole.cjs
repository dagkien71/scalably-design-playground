const fs = require('fs');
const { PNG } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/pngjs');

const data = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/card1_bg.png');
const png = PNG.sync.read(data);

console.log('PNG width:', png.width, 'height:', png.height);

// Check pixels around x = 140 (center of 280), y = 0..30
console.log('Center x =', Math.floor(png.width / 2));
const cx = Math.floor(png.width / 2);

// Sample colors at cx - 40 (normal gradient) vs cx (hole)
for (let y = 0; y < 35; y += 2) {
  const idxNormal = (png.width * y + (cx - 45)) << 2;
  const idxHole = (png.width * y + cx) << 2;
  console.log(`y=${y}: Normal rgba(${png.data[idxNormal]},${png.data[idxNormal+1]},${png.data[idxNormal+2]},${png.data[idxNormal+3]}) | Center rgba(${png.data[idxHole]},${png.data[idxHole+1]},${png.data[idxHole+2]},${png.data[idxHole+3]})`);
}

