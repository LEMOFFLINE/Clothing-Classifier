# 示例商品目录

把待处理图片按下面的结构放入 `samples/products`：

```text
products/
├── TSH-001/
│   ├── main/
│   │   └── 01.jpg
│   ├── colors/
│   │   ├── 01.jpg
│   │   └── 02.jpg
│   └── detail/
│       └── 01.jpg
└── POLO-001/
    ├── main/
    ├── colors/
    └── detail/
```

- `main`：商品主图，第一张用于判断商品类别。
- `colors`：不同颜色或角度的图片，模型会识别颜色和正反面。
- `detail`：商品细节图，仅记录到报告，不参与类别判断。

图片支持 PNG、JPG、JPEG、WebP 和 AVIF。
