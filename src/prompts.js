export const PRODUCT_CATEGORIES = [
  'tshirt',
  'polo',
  'hoodie',
  'outerwear',
  'workwear-set',
  'protection',
  'other'
];

export function productPrompt() {
  return `你是一名商品图片分类助手。分析图片中的服装商品，只返回 JSON 对象：
{
  "type": "具体商品类型",
  "name": "简洁的中文商品名",
  "description": "15至30字的客观描述",
  "category": "${PRODUCT_CATEGORIES.join('|')}",
  "series": "经典款|商务款|运动款|休闲款|功能款",
  "tier": "economy|quality|premium",
  "confidence": 0到1之间的小数,
  "features": ["可从图片确认的特点"]
}

无法确认时使用 other，不要臆测图片中看不到的材质、价格或性能。`;
}

export function colorPrompt(count) {
  return `依次分析下面 ${count} 张同一商品的颜色图片，只返回 JSON 数组。
每个元素必须对应一张输入图片：
[
  {
    "isFront": true,
    "color": "标准中文颜色名",
    "confidence": 0到1之间的小数
  }
]

isFront 表示图片是否主要展示商品正面。无法确定颜色时填写“未知”。`;
}
