const fs = require('fs');
const { PNG } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/pngjs');

const data = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/orange_card_bg.png');
const png = PNG.sync.read(data);

console.log('Orange PNG width:', png.width, 'height:', png.height);

// Check pixels near top center
const cx = Math.floor(png.width / 2);
for (let y = 0; y < 40; y += 2) {
  const idxHole = (png.width * y + cx) << 2;
  const idxSide = (png.width * y + (cx - 50)) << 2;
  console.log(`y=${y}: Hole rgba(${png.data[idxHole]},${png.data[idxHole+1]},${png.data[idxHole+2]},${png.data[idxHole+3]}) | Side rgba(${png.data[idxSide]},${png.data[idxSide+1]},${png.data[idxSide+2]},${png.data[idxSide+3]})`);
}

