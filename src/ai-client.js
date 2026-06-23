import { imageToDataUrl } from './scanner.js';

function extractJson(text, expected) {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1];
  const source = fenced ?? text;
  const pattern = expected === 'array' ? /\[[\s\S]*\]/ : /\{[\s\S]*\}/;
  const match = source.match(pattern);
  if (!match) throw new Error('模型响应中没有找到有效 JSON');
  return JSON.parse(match[0]);
}

export class VisionClient {
  constructor(config) {
    this.config = config;
  }

  async request(prompt, imagePaths, expected = 'object') {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.config.timeoutMs);

    try {
      const response = await fetch(`${this.config.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.config.apiKey}`
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: this.config.model,
          temperature: 0.2,
          messages: [{
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              ...imagePaths.map((imagePath) => ({
                type: 'image_url',
                image_url: { url: imageToDataUrl(imagePath) }
              }))
            ]
          }]
        })
      });

      const payload = await response.json();
      if (!response.ok || payload.error) {
        throw new Error(payload.error?.message ?? `API 请求失败：${response.status}`);
      }

      const content = payload.choices?.[0]?.message?.content;
      if (typeof content !== 'string') {
        throw new Error('模型没有返回文本内容');
      }

      return extractJson(content, expected);
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error(`AI 请求超时（${this.config.timeoutMs}ms）`);
      }
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }
}

export { extractJson };
