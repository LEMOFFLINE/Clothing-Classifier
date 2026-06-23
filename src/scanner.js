import fs from 'node:fs';
import path from 'node:path';

const IMAGE_PATTERN = /\.(avif|jpe?g|png|webp)$/i;
export const IMAGE_GROUPS = ['main', 'colors', 'detail'];

function readImages(directory, group) {
  if (!fs.existsSync(directory)) return [];

  return fs.readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && IMAGE_PATTERN.test(entry.name))
    .map((entry) => ({
      name: entry.name,
      path: path.join(directory, entry.name),
      relativePath: path.posix.join(group, entry.name)
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
}

function readProduct(productPath, productId) {
  const images = Object.fromEntries(
    IMAGE_GROUPS.map((group) => [
      group,
      readImages(path.join(productPath, group), group)
    ])
  );

  return {
    productId,
    path: productPath,
    images,
    imageCount: IMAGE_GROUPS.reduce(
      (total, group) => total + images[group].length,
      0
    )
  };
}

export function scanProducts(inputDir) {
  if (!fs.existsSync(inputDir)) {
    throw new Error(`输入目录不存在：${inputDir}`);
  }

  const isSingleProduct = IMAGE_GROUPS.some((group) =>
    fs.existsSync(path.join(inputDir, group))
  );
  if (isSingleProduct) {
    return [readProduct(inputDir, path.basename(inputDir))];
  }

  return fs.readdirSync(inputDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .map((entry) =>
      readProduct(path.join(inputDir, entry.name), entry.name)
    )
    .sort((a, b) => a.productId.localeCompare(b.productId, 'zh-CN'));
}

export function mimeTypeForImage(imagePath) {
  const extension = path.extname(imagePath).toLowerCase();
  const types = {
    '.avif': 'image/avif',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp'
  };
  return types[extension] ?? 'application/octet-stream';
}

export function imageToDataUrl(imagePath) {
  const data = fs.readFileSync(imagePath).toString('base64');
  return `data:${mimeTypeForImage(imagePath)};base64,${data}`;
}
