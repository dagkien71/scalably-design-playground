const fs = require('fs');

// Check dimensions and file size of user uploaded image
const stats = fs.statSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/.user_uploaded/media_1794817450501_700041ee.png');
console.log('File size:', stats.size);

// Read PNG header to get width and height
const buf = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/.user_uploaded/media_1794817450501_700041ee.png');
const width = buf.readUInt32BE(16);
const height = buf.readUInt32BE(20);
console.log(`Image resolution: ${width} x ${height}`);

