import assert from 'node:assert/strict';
import test from 'node:test';
import { extractJson } from '../src/ai-client.js';

test('extractJson 支持 Markdown JSON 代码块', () => {
  const value = extractJson('结果如下：```json\n{"category":"polo"}\n```', 'object');
  assert.deepEqual(value, { category: 'polo' });
});

test('extractJson 支持 JSON 数组', () => {
  const value = extractJson('[{"isFront":true,"color":"黑色"}]', 'array');
  assert.equal(value[0].color, '黑色');
});
