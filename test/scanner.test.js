import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { scanProducts, mimeTypeForImage } from '../src/scanner.js';

test('scanProducts 按目录读取商品图片', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'product-classifier-'));
  const product = path.join(root, 'TSH-001');
  fs.mkdirSync(path.join(product, 'main'), { recursive: true });
  fs.mkdirSync(path.join(product, 'colors'), { recursive: true });
  fs.mkdirSync(path.join(product, 'detail'), { recursive: true });
  fs.writeFileSync(path.join(product, 'main', '1.png'), 'fake');
  fs.writeFileSync(path.join(product, 'colors', 'black.jpg'), 'fake');
  fs.writeFileSync(path.join(product, 'detail', 'readme.txt'), 'ignore');

  const results = scanProducts(root);
  assert.equal(results.length, 1);
  assert.equal(results[0].productId, 'TSH-001');
  assert.equal(results[0].images.main.length, 1);
  assert.equal(results[0].images.colors.length, 1);
  assert.equal(results[0].images.detail.length, 0);
  assert.equal(results[0].imageCount, 2);

  fs.rmSync(root, { recursive: true, force: true });
});

test('mimeTypeForImage 返回正确 MIME 类型', () => {
  assert.equal(mimeTypeForImage('product.PNG'), 'image/png');
  assert.equal(mimeTypeForImage('product.webp'), 'image/webp');
  assert.equal(mimeTypeForImage('product.jpeg'), 'image/jpeg');
});

test('scanProducts 可以直接读取单个商品目录', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'single-product-'));
  const product = path.join(root, 'POLO-001');
  fs.mkdirSync(path.join(product, 'main'), { recursive: true });
  fs.writeFileSync(path.join(product, 'main', 'front.png'), 'fake');

  const results = scanProducts(product);
  assert.equal(results.length, 1);
  assert.equal(results[0].productId, 'POLO-001');
  assert.equal(results[0].images.main.length, 1);

  fs.rmSync(root, { recursive: true, force: true });
});
