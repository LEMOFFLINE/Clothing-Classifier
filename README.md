# AI Product Classifier

一个基于视觉大模型的商品图片自动分类工具，可批量识别服装类别、颜色及图片正反面，并生成结构化 JSON 报告。

该项目来源于真实企业商品管理场景：人工整理大量商品图片耗时且容易出错，因此将重复性的分类工作交给视觉模型，再由人工复核低置信度结果。

## 功能

- 批量扫描多个商品目录。
- 根据主图识别商品类型、分类、名称和档次。
- 分批识别颜色图片，降低单次请求体积。
- 判断颜色图是商品正面还是背面。
- 自动过滤并统计背面图片。
- AI 调用失败时标记人工复核，不中断整批任务。
- 支持 `--mock` 离线演示和 `--scan-only` 安全预检。
- 默认不移动、不覆盖、不删除任何原始图片。

## 技术栈

- Node.js 20+
- JavaScript ES Modules
- OpenAI 兼容多模态接口
- 通义千问 Qwen-VL（默认配置）
- Node.js Test Runner

## 快速开始

### 1. 安装

```bash
npm install
```

### 2. 配置模型

复制环境变量示例：

```bash
copy .env.example .env
```

在 `.env` 中填写自己的密钥：

```env
AI_API_KEY=你的接口密钥
AI_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
AI_MODEL=qwen3-vl-flash
INPUT_DIR=D:\products
OUTPUT_DIR=./output
```

接口密钥仅从本地 `.env` 文件读取。不要把真实密钥写入代码、README
或 `.env.example`，也不要提交 `.env` 文件。

`INPUT_DIR` 和 `OUTPUT_DIR` 是可选配置。设置后，日常使用只需执行
`npm start`，无需每次输入路径。

### 3. 准备图片

```text
products/
└── TSH-001/
    ├── main/
    │   └── 01.jpg
    ├── colors/
    │   ├── black-front.jpg
    │   └── black-back.jpg
    └── detail/
        └── fabric.jpg
```

完整说明见 [samples/README.md](samples/README.md)。

### 4. 执行分类

```bash
npm start -- --input "D:\products" --output output
```

也可以省略 `--input`，直接传入路径：

```bash
npm start -- "D:\products"
```

输入路径既可以是包含多个商品的根目录，也可以是直接包含
`main`、`colors`、`detail` 的单个商品目录。

仅检查目录，不调用模型：

```bash
npm start -- --scan-only --input "D:\products"
```

无需密钥运行演示模式：

```bash
npm run demo
```

该命令会自动生成少量无业务数据的占位图片，并输出一份模拟分类报告。

限制本次只处理前 5 个商品：

```bash
npm start -- --input "D:\products" --limit 5
```

## 输出结果

任务完成后会生成：

```text
output/
└── classification-report.json
```

报告包含：

- 每个商品的标准化分类结果。
- 模型置信度和需要人工复核的错误信息。
- 主图、详情图和颜色图相对路径。
- 每张颜色图的颜色、正反面与置信度。
- 分类数量、保留正面图和过滤背面图统计。

## 测试

```bash
npm test
```

执行语法检查和全部测试：

```bash
npm run check
```

## 项目结构

```text
AI-Product-Classifier/
├── src/
│   ├── ai-client.js
│   ├── classifier.js
│   ├── cli.js
│   ├── config.js
│   ├── prompts.js
│   ├── report.js
│   └── scanner.js
├── test/
├── samples/
├── docs/
├── output/
├── .env.example
└── README.md
```

详细设计见 [docs/architecture.md](docs/architecture.md)。

## 项目亮点

- 从真实业务痛点抽象出的独立自动化工具。
- 将目录扫描、模型调用、结果校验和报告生成解耦。
- 支持可替换的 OpenAI 兼容视觉模型。
- 对模型异常、JSON 格式错误和缺少主图提供容错。
- 使用离线 Mock 模式保证项目可以直接演示。

## 安全提示

- 如果真实密钥曾经写入过代码或提交记录，请先在模型平台撤销旧密钥。
- `.env`、本地凭据、运行报告和商品图片默认不会被 Git 跟踪。
- 公开仓库前，请再次检查提交内容中是否包含企业数据。

## License

[MIT](LICENSE)
