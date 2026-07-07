import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const svgContent = fs.readFileSync(path.join(root, 'icon.svg'), 'utf-8');

const sizes = [
  { name: 'icon-512.png', size: 512 },
  { name: 'icon-192.png', size: 192 },
  { name: 'icon-180.png', size: 180 },
];

for (const { name, size } of sizes) {
  const resvg = new Resvg(svgContent, {
    fitTo: { mode: 'width', value: size },
    background: 'transparent',
  });
  const png = resvg.render().asPng();
  fs.writeFileSync(path.join(root, name), png);
  console.log(`✅ ${name} (${size}x${size})`);
}
