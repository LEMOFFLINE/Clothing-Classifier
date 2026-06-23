#!/usr/bin/env node
import process from 'node:process';
import { createConfig, validateConfig } from './config.js';
import { scanProducts } from './scanner.js';
import { VisionClient } from './ai-client.js';
import { classifyProduct } from './classifier.js';
import { saveReport } from './report.js';

function help() {
  console.log(`
AI Product Classifier

用法：
  npm start -- --input <商品目录> [--output <输出目录>]
  npm start -- "<商品目录>"

参数：
  --input <dir>    商品根目录或单个商品目录
  --output <dir>   报告输出目录，默认 output
  --limit <n>      最多处理 n 个商品
  --scan-only      只扫描目录，不调用 AI
  --mock           使用模拟结果，适合演示和测试
  --help           显示帮助
`);
}

export function parseArgs(args) {
  const options = {};
  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];
    if (argument === '--input') {
      options.inputDir = args[++index];
      if (!options.inputDir) throw new Error('--input 后需要提供目录');
    } else if (argument === '--output') {
      options.outputDir = args[++index];
      if (!options.outputDir) throw new Error('--output 后需要提供目录');
    } else if (argument === '--limit') {
      options.limit = Number(args[++index]);
      if (!Number.isInteger(options.limit) || options.limit <= 0) {
        throw new Error('--limit 必须是大于 0 的整数');
      }
    }
    else if (argument === '--scan-only') options.scanOnly = true;
    else if (argument === '--mock') options.mock = true;
    else if (argument === '--help' || argument === '-h') options.help = true;
    else if (!argument.startsWith('-') && !options.inputDir) {
      options.inputDir = argument;
    }
    else throw new Error(`未知参数：${argument}`);
  }
  return options;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    help();
    return;
  }

  const config = createConfig(options);
  validateConfig(config);

  let products = scanProducts(config.inputDir);
  if (config.limit && config.limit > 0) {
    products = products.slice(0, config.limit);
  }

  console.log(`扫描目录：${config.inputDir}`);
  console.log(`发现商品：${products.length}`);

  for (const product of products) {
    console.log(
      `- ${product.productId}: 主图 ${product.images.main.length}，` +
      `颜色图 ${product.images.colors.length}，详情图 ${product.images.detail.length}`
    );
  }

  if (config.scanOnly) return;
  if (products.length === 0) {
    console.log('没有发现商品目录，未生成报告。');
    return;
  }

  const client = new VisionClient(config);
  const results = [];

  for (let index = 0; index < products.length; index += 1) {
    const product = products[index];
    process.stdout.write(`[${index + 1}/${products.length}] 分类 ${product.productId} ... `);
    const result = await classifyProduct(product, client, config);
    results.push(result);
    console.log(
      `${result.analysis.category} / ${result.analysis.name}` +
      (result.error ? `（需复核：${result.error}）` : '')
    );
  }

  const { reportPath, summary } = saveReport(config.outputDir, results, {
    model: config.mock ? 'mock' : config.model,
    inputDirectory: config.inputDir
  });

  console.log('\n处理完成');
  console.log(`成功：${summary.succeeded}`);
  console.log(`需人工复核：${summary.needsReview}`);
  console.log(`保留正面颜色图：${summary.frontColorImages}`);
  console.log(`识别为背面：${summary.filteredBackImages}`);
  console.log(`报告：${reportPath}`);
}

main().catch((error) => {
  console.error(`错误：${error.message}`);
  process.exitCode = 1;
});
