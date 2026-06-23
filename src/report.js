import fs from 'node:fs';
import path from 'node:path';

export function buildSummary(results) {
  const summary = {
    total: results.length,
    succeeded: results.filter((item) => !item.error).length,
    needsReview: results.filter((item) => item.error).length,
    categories: {},
    colorImages: 0,
    frontColorImages: 0,
    filteredBackImages: 0
  };

  for (const result of results) {
    const category = result.analysis.category;
    summary.categories[category] = (summary.categories[category] ?? 0) + 1;
    summary.colorImages += result.images.colors.length;
    summary.frontColorImages += result.selectedColorImages.length;
    summary.filteredBackImages +=
      result.images.colors.length - result.selectedColorImages.length;
  }

  return summary;
}

export function saveReport(outputDir, results, metadata = {}) {
  fs.mkdirSync(outputDir, { recursive: true });
  const summary = buildSummary(results);
  const report = {
    generatedAt: new Date().toISOString(),
    ...metadata,
    summary,
    products: results
  };

  const reportPath = path.join(outputDir, 'classification-report.json');
  fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  return { reportPath, summary };
}
