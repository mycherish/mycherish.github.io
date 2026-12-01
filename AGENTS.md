# AGENTS.md — Caelum 的博客协作规约

> 本文件是 DSH（DeepSeek Harness）与 Codex 等一切代码代理在本仓库的“宪法”。
> 动手写代码前必须先读完本文件；细节规则见 `docs/design-language.md`。

## 1. 项目速览

- 静态博客：**Hugo 0.136+ + LoveIt 主题**（子模块），中文为主（zh-CN），存在 en 版本。
- 结构：
  - `config.toml` —— 站点配置（菜单/搜索/常量）。
  - `layouts/` —— 所有页面定制（`_default/baseof.html`、`partials/header.html`、`products/`）。
  - `static/css/` —— 样式（`site-ui.css` 是设计 token 与公共样式的唯一真源）。
  - `content/` —— Markdown（`posts/` 与 `products/`；产品页使用丰富 front matter）。
  - `i18n/` —— zh-CN / en 文案键。
  - `tests/` —— `node --test` 结构测试 + Playwright 浏览器测试。
- 供应商主题源码（`themes/LoveIt`）**不许直接修改**。

## 2. 硬性规约（违反即返工）

1. **公共头部**：任何页面/新模板都必须通过 `_default/baseof.html` 注入的 `partials/header.html` 获得站点导航，
   **禁止自绘导航栏或复制头部代码**。仅产品营销页（`layouts/products/single.html`）保留既有独立头部，
   但新营销页应先与它对齐而不是另起炉灶。
2. **设计 token**：颜色、圆角、阴影、动效、字体只允许来自 `static/css/site-ui.css` 的 `--ui-*` 变量，
   不要在页面 CSS 里自造十六进制色或新的字号。
3. **风格公式**：Claude 的暖纸底与书卷衬线标题 × Apple 的系统字、毛玻璃头部与克制动效 × Gemini 的大圆角卡片、
   胶囊 chip 与柔和点缀。具体配方见 `docs/design-language.md`。
4. **双主题**：所有改动必须同时核对 light/dark 两套 token（`:root[data-theme="dark"]`）。
5. **双语文案**：面向用户的新文案必须进 `i18n/zh-CN.toml` 与 `i18n/en.toml`，不要硬编码在模板里（产品正文除外）。
6. **可访问性**：正文与 UI 文本对比度 ≥ 4.5:1；交互元素保留 `:focus-visible` 环；动效尊重 `prefers-reduced-motion`。
7. **响应式**：新增布局在 1440px 与 390px 两档验证，移动端不得出现横向滚动。
8. **搜索是站内的**：`type = "lunr"`，索引由 Hugo 构建期生成（`[outputs] home` 里的 `JSON` → `/index.json`），
   浏览器端检索。**不要**再切回 `algolia` 或填 `PASDMWALPK / index.zh-cn / b42948e5…`
   ——那是 LoveIt 官方示例站的公共凭据，搜出来的是主题文档，不是你站点的内容。

## 3. 常用命令

```bash
hugo --noBuildLock -d public          # 构建（本机 hugo 位于 /opt/homebrew/bin/hugo）
node --test tests/*.test.cjs          # 结构测试（含 browser 用例，需要 Playwright；不适合时跳过 *.browser.cjs）
```

## 4. 提交

- Conventional Commits，格式沿用历史：`feat(products): ...` / `docs(product): ...`，中文描述正文。
- 每次交付前运行第 3 节命令并粘贴输出作为证据。
