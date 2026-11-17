const fs = require('fs');
const { PNG } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/pngjs');

const data = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/card1_bg.png');
const png = PNG.sync.read(data);

console.log('Searching for white pixels in top 100px:');
let whitePixels = [];
for (let y = 0; y < 100; y++) {
  for (let x = 0; x < png.width; x++) {
    const idx = (png.width * y + x) << 2;
    const r = png.data[idx];
    const g = png.data[idx+1];
    const b = png.data[idx+2];
    const a = png.data[idx+3];
    // if pixel is bright white
    if (r > 240 && g > 240 && b > 240 && a > 200) {
      whitePixels.push({ x, y, r, g, b, a });
    }
  }
}

console.log('Total white pixels in top 100px:', whitePixels.length);
if (whitePixels.length > 0) {
  const xs = whitePixels.map(p => p.x);
  const ys = whitePixels.map(p => p.y);
  console.log(`X range: ${Math.min(...xs)} to ${Math.max(...xs)} (center: ${(Math.min(...xs)+Math.max(...xs))/2})`);
  console.log(`Y range: ${Math.min(...ys)} to ${Math.max(...ys)} (center: ${(Math.min(...ys)+Math.max(...ys))/2})`);
}

