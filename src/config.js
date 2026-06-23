import path from 'node:path';
import process from 'node:process';
import 'dotenv/config';

function numberFromEnv(name, fallback) {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

export function createConfig(options = {}) {
  return {
    inputDir: path.resolve(
      options.inputDir ?? process.env.INPUT_DIR ?? 'samples/products'
    ),
    outputDir: path.resolve(
      options.outputDir ?? process.env.OUTPUT_DIR ?? 'output'
    ),
    apiKey: (process.env.AI_API_KEY ?? '').trim(),
    baseUrl: (process.env.AI_BASE_URL ??
      'https://dashscope.aliyuncs.com/compatible-mode/v1').replace(/\/$/, ''),
    model: process.env.AI_MODEL ?? 'qwen3-vl-flash',
    timeoutMs: numberFromEnv('AI_TIMEOUT_MS', 60_000),
    colorBatchSize: numberFromEnv('COLOR_BATCH_SIZE', 4),
    mock: Boolean(options.mock),
    scanOnly: Boolean(options.scanOnly),
    limit: options.limit ?? null
  };
}

export function validateConfig(config) {
  const missingApiKey = !config.apiKey || config.apiKey === 'your_api_key_here';
  if (!config.mock && !config.scanOnly && missingApiKey) {
    throw new Error('缺少 AI_API_KEY。请复制 .env.example 为 .env 并填写密钥。');
  }
}
