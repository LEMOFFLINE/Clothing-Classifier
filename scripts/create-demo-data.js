import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('samples/products');
const pixelPng = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64'
);

const files = [
  'TSH-DEMO/main/front.png',
  'TSH-DEMO/colors/black-front.png',
  'TSH-DEMO/colors/black-back.png',
  'TSH-DEMO/detail/fabric.png',
  'POLO-DEMO/main/front.png',
  'POLO-DEMO/colors/blue-front.png'
];

for (const relativePath of files) {
  const target = path.join(root, relativePath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  if (!fs.existsSync(target)) fs.writeFileSync(target, pixelPng);
}

console.log(`已准备 ${files.length} 张离线演示占位图。`);
