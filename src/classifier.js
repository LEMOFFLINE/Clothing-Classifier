import { productPrompt, colorPrompt, PRODUCT_CATEGORIES } from './prompts.js';

const DEFAULT_ANALYSIS = {
  type: 'unknown',
  name: '待人工确认商品',
  description: '自动识别失败，需要人工复核',
  category: 'other',
  series: '经典款',
  tier: 'quality',
  confidence: 0,
  features: []
};

function normalizeProductAnalysis(value) {
  const category = PRODUCT_CATEGORIES.includes(value?.category)
    ? value.category
    : 'other';

  return {
    type: String(value?.type ?? 'unknown'),
    name: String(value?.name ?? DEFAULT_ANALYSIS.name),
    description: String(value?.description ?? DEFAULT_ANALYSIS.description),
    category,
    series: String(value?.series ?? DEFAULT_ANALYSIS.series),
    tier: ['economy', 'quality', 'premium'].includes(value?.tier)
      ? value.tier
      : 'quality',
    confidence: Math.max(0, Math.min(1, Number(value?.confidence) || 0)),
    features: Array.isArray(value?.features) ? value.features.map(String) : []
  };
}

function normalizeColorAnalysis(value, image) {
  return {
    image: image.relativePath,
    isFront: value?.isFront !== false,
    color: String(value?.color ?? '未知'),
    confidence: Math.max(0, Math.min(1, Number(value?.confidence) || 0))
  };
}

function mockProduct(product) {
  const prefix = product.productId.split(/[-_]/)[0].toUpperCase();
  const categories = {
    TSH: ['tshirt', 'T恤'],
    POLO: ['polo', 'POLO衫'],
    HOD: ['hoodie', '连帽卫衣'],
    COAT: ['outerwear', '外套'],
    SUIT: ['workwear-set', '工作服套装'],
    UVP: ['protection', '防护服']
  };
  const [category, name] = categories[prefix] ?? ['other', '待确认商品'];
  return normalizeProductAnalysis({
    type: category,
    name,
    description: '演示模式生成的商品分类结果',
    category,
    series: '经典款',
    tier: 'quality',
    confidence: 0.88,
    features: ['批量分类演示']
  });
}

export async function classifyProduct(product, client, config) {
  const mainImage = product.images.main[0];
  let analysis;
  let error = null;

  if (!mainImage) {
    analysis = { ...DEFAULT_ANALYSIS, name: product.productId };
    error = '缺少 main 目录下的主图';
  } else if (config.mock) {
    analysis = mockProduct(product);
  } else {
    try {
      analysis = normalizeProductAnalysis(
        await client.request(productPrompt(), [mainImage.path])
      );
    } catch (requestError) {
      analysis = { ...DEFAULT_ANALYSIS, name: product.productId };
      error = requestError.message;
    }
  }

  const colors = [];
  const batchSize = config.colorBatchSize;
  for (let index = 0; index < product.images.colors.length; index += batchSize) {
    const batch = product.images.colors.slice(index, index + batchSize);

    if (config.mock) {
      colors.push(...batch.map((image, offset) =>
        normalizeColorAnalysis({
          isFront: offset % 2 === 0,
          color: ['黑色', '白色', '蓝色', '灰色'][offset % 4],
          confidence: 0.85
        }, image)
      ));
      continue;
    }

    try {
      const response = await client.request(
        colorPrompt(batch.length),
        batch.map((image) => image.path),
        'array'
      );

      batch.forEach((image, offset) => {
        colors.push(normalizeColorAnalysis(response[offset], image));
      });
    } catch (requestError) {
      batch.forEach((image) => {
        colors.push(normalizeColorAnalysis({}, image));
      });
      error ??= `颜色分析失败：${requestError.message}`;
    }
  }

  return {
    productId: product.productId,
    analysis,
    error,
    images: {
      main: product.images.main.map((image) => image.relativePath),
      detail: product.images.detail.map((image) => image.relativePath),
      colors
    },
    selectedColorImages: colors.filter((color) => color.isFront)
  };
}
