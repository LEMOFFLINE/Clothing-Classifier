import assert from 'node:assert/strict';
import test from 'node:test';
import { buildSummary } from '../src/report.js';

test('buildSummary 汇总分类和颜色图筛选结果', () => {
  const summary = buildSummary([
    {
      error: null,
      analysis: { category: 'tshirt' },
      images: { colors: [{}, {}] },
      selectedColorImages: [{}]
    },
    {
      error: '缺少主图',
      analysis: { category: 'other' },
      images: { colors: [] },
      selectedColorImages: []
    }
  ]);

  assert.deepEqual(summary.categories, { tshirt: 1, other: 1 });
  assert.equal(summary.total, 2);
  assert.equal(summary.succeeded, 1);
  assert.equal(summary.needsReview, 1);
  assert.equal(summary.filteredBackImages, 1);
});
