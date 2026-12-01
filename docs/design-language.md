# Caelum 设计语言 — Gemini × Claude × Apple 取长补短

> 目标：让博客给人“一本装订讲究的手册”（Claude），翻起来“精密顺滑”（Apple），
> 修辞上保留一点“彩色圆角的亲和力”（Gemini）。
> 本文是唯一风格真源；`static/css/site-ui.css` 是它的实现，根目录 `AGENTS.md` 是它的执行入口。

## 一、三家各取什么（证据）

| 来源 | 取 | 不取 | 依据 |
| --- | --- | --- | --- |
| **Claude / Anthropic** | 暖纸底色、墨色层级、书卷衬线大标题、细线框、克制的“纸面”质感 | 大面积陶土橙作功能色（本站品牌是绿） | claude.ai 现用色板：陶土 #D97757、雾绿 #629987、杏色 #EBC9B7、薰衣草 #CBCADB；衬线展示字体 Copernicus |
| **Apple** | 系统字体栈（SF Pro / PingFang）、8pt 间距节奏、毛玻璃导航、小而柔的双层阴影、克制的微动效 | 冷白高对比到发亮的底色 | apple.com.cn 导航实测：`rgba(255,255,255,.8)` + `backdrop-filter: blur(20px) saturate(…)`，字体经 /wss/fonts 加载 SF Pro |
| **Gemini / Material 3** | 20px+ 大圆角卡片、胶囊 chip 与按钮、轻巧的悬浮反馈（抬起+描边着色） | 高饱和渐变和彩色大色块（与暖纸气质冲突） | M3 形状尺度 large/extra-large ≈ 16/28px，按钮默认 full-pill |

## 二、设计 tokens（实现在 site-ui.css）

| Token | Light | Dark | 语义 |
| --- | --- | --- | --- |
| `--ui-bg` | `#f7f5ef` 热纸 | `#1a1814` 暖墨黑 | 页面底色（Claude 纸感） |
| `--ui-text / --ui-muted / --ui-meta` | `#23211c / #5f5b52 / #6e6a60` | `#edeadf / #b4b0a2 / #a29e90` | 墨色三级（对比度 14.8 / 6.2 / 5.0） |
| `--ui-line / --ui-panel / --ui-card` | `#e3dfd2 / #efebe0 / #fdfcf9` | `#36332a / #24211a / #221f18` | 细线、面板、卡片 |
| `--ui-accent` | `#3d6335` 苔绿 | `#b9d3a2` 幼芽 | 唯一功能色（链接/激活/chip）|
| `--ui-radius / -lg / -pill` | 10 / 20 / 999px | 同 | 控件 / 卡片 / 胶囊 |
| `--ui-shadow-1 / -2` | 双层柔影 | 同 | 静置 / 悬浮 |
| `--ui-ease / --ui-fast` | `cubic-bezier(.2,0,.1,1) / .18s` | 同 | 动效曲线与时长 |
| `--ui-font / --ui-serif` | 系统栈 / Georgia+思源宋 | 同 | 正文 / 标题 |

## 三、组件配方

1. **公共头部**（`partials/header.html`，baseof 注入）
   - 品牌区：**一个**品牌印记——`config.toml` 里的 `params.header.title.logo`（/images/logo.jpg 星月宇航员，34px 圆形）+ 无衬线 700 站名；
     不要再叠加 CSS 自绘徽标（曾有一版 accent 叶形 `a::before`，与头像重复，已删除）；间距交给 `a` 的 `gap: 10px`，`.logo` 不再加额外 margin；
   - 毛玻璃：`background: rgb(bg/82%)` + `backdrop-filter: blur(20px) saturate(180%)`，1px 细线压底；
   - 导航文本项为幽灵胶囊（hover 浮出 panel 底），**当前项是实心 accent 胶囊**（状态必须一眼可辨）；
   - 桌面搜索默认收起成 36px 幽灵图标，点击/聚焦原地展开，ESC 或点击别处收起；桌面端解除 LoveIt 的模态遮罩（body.blur），结果面板跟随 token（卡片式、圆角 14px）；
     收起态必须让 `input` 的文字与 placeholder 都变透明（`color: transparent` + `::placeholder{color:transparent}`），
     否则占位符会在 36px 里溢出、和放大镜叠成“花字”；同时给 `.search` 加 `overflow:hidden`（展开时再放开，避免裁掉面板）。
   - 搜索面板 `.search-dropdown.desktop` 用 `right: max(2rem, calc((100% - 1120px)/2))` 贴齐头部内容列右缘（`100%` 是布局视口，已排除滚动条，别写成 `100vw`）；
     排版规则必须写成 `.search-dropdown .dropdown-menu .suggestions ...`——主题就是这一层深，浅一层的选择器会被它压住，字号永远停在 16px；
     暗色还要加 `[theme="dark"]` 前缀同级覆盖（主题用属性选择器提了一级，并且它自己的二级文字 `#5d5d5f` 在深色卡片上只有 3:1）。
   - 关闭逻辑在 `static/js/site-search.js`：LoveIt 只在点击 `#mask` 时撤销 `body.blur` / `.open`，桌面端遮罩被藏起来后这两个状态会残留，
     所以 ESC 与外部点击都要显式 clear + blur + 去掉 `body.blur`。该脚本必须等 DOM 就绪（`DOMContentLoaded`），因为它被放在 `<head>`。
   - 分隔线只是 1px 细线（`--ui-line`），工具区（主题/语言）与导航区之间留出呼吸。
2. **页面 Hero**：eyebrow（accent 小号大写字距）→ 衬线大标题（clamp 1.9–2.6rem，左对齐）→ 静音色导语 → 细线分节；
   右上角允许极淡的品牌色径向光晕（≤13% 透明度）， 只这一处用渐变。
3. **产品卡片**（目录型页面通用）
   - 顶部信息行：左侧 44px 图标 tile（emoji 产品图标，`--icon-tint` 调 14% 底色 + 24% 描边圆角 12px），右侧版本胶囊 chip；
   - 卡片标题**无衬线 700**（与大标题的衬线形成层级），悬停时染 accent；
   - 摘要正文、meta 行（`--ui-meta`）依次排布，meta 行 `margin-top: auto` 钉底；
   - CTA 为实心 `--ui-accent` 胶囊按钮（`--ui-on-accent` 文字）；
   - **整卡可点**：CTA 的 `::after` 拉伸覆盖整卡（stretched-link 模式），卡内不留第二个链接；
     键盘焦点时 outline 画在 `::after`（即整卡轮廓）上。
4. **链接**：按钮化 CTA；下划线仅用于正文内联链接；箭头 `↗` 在 hover 时位移 2–3px；
   数字时长一律 `--ui-fast`，曲线统一 `--ui-ease`。
5. **留白**：区块节奏近似 8pt 栅格——hero 上下 2.6rem、网格 gap 1.4rem、卡内 1.6rem；
   目录页宽度与头部栅格对齐（1120px）。

## 四、如何让 DSH / Codex 稳定产出这个风格

机制（按优先级）：

1. **规约前置**：两个工具都会自动读仓库根 `AGENTS.md`。风格约束写在“硬性规约”里，
   相当于把“选型”从每次对话里移除，只在首次发生一次。
2. **token 真源**：告诉模型“只准用 `--ui-*`”——AI 最大的风格漂移来自自造色/自造圆角；锁死 token 即锁死风格。
3. **头部复用**：明令“禁自绘头部，走 baseof”；AI 重设计页面最爱重写导航，这一条保住站点一致性。
4. **Prompt 模板**（新页面复制粘贴）：

   > 在本博客新增页面 X，遵循 `AGENTS.md` 与 `docs/design-language.md`：
   > ① 模板放 `layouts/<section>/`，通过 baseof 复用公共头部，namespace 类名 `<x>`；
   > ② 样式新建 `static/css/<x>.css`，只允许引用 site-ui.css 的 --ui-* token（颜色/圆角/阴影/动效零例外）；
   > ③ 结构 = 目录式 hero（eyebrow + 衬线标题 + 导语 + 细线）+ `--ui-radius-lg` 卡片网格 + 胶囊 chip 标注；
   > ④ hover 只允许“抬起 ≤3px + 阴影加深 + 描边混色”，全部 `--ui-fast/--ui-ease`，尊重 prefers-reduced-motion；
   > ⑤ 文案进 i18n 两份；完成后跑 `hugo --noBuildLock` 与 `node --test`，贴出输出，并列出 1440/390、light/dark 四种组合的自查结果。

5. **验收闭环**： bliże 构建与测试必须通过；浏览器验收按“1440/390 × light/dark”四象限截图自查。

## 五、踩坑清单（历史教训）

- AI 生成整页 HTML 时容易丢掉公共头部与主题切换 → 必须走 baseof + `site-controls`。
- 直接改 `themes/LoveIt` 会在升级子模块时丢失 → 永远在 `layouts/` 与 `static/css/` 覆盖。
- 深色主题被当成“加个反色”处理 → 必须单独核对五级墨色，不止背景。
- 动效堆叠超过 200ms 会显得廉价 → 时长封顶 `--ui-fast`，曲线统一 `--ui-ease`。
- 主题的 `header { z-index: 150; background: … }` 是**全局元素选择器**，页面内容里写成 `<header>` 的 hero
  （产品目录的 `.directory-hero`、营销页的 `.site-header`）也会命中：它和固定头部同级却更晚出现，
  于是把头部的语言/主题下拉整个盖住（表现为“弹窗被一层白膜压住”）。
  固定头部统一 `z-index: var(--ui-z-header)`（400），内容区 `<header>` 一律 `z-index: 0`。
- `.page a:hover { color: var(--ui-accent) }` 是正文链接的默认悬停色，但它会命中**实心按钮**（本身就是 `<a>`）：
  文字色和按钮底色同为 accent，悬停瞬间标签直接消失。凡是 accent 底的可点元素，必须在同级或更高优先级里把
  `color` 钉回 `--ui-on-accent`（产品卡的 CTA 就是这么修的：卡片任意位置悬停时，`::after` 热区让按钮命中 `:hover`）。
- 判断“谁盖了谁”不要靠肉眼：`document.elementFromPoint(x, y)` 返回的是最上层元素，
  再配合 `getComputedStyle` 打一遍祖先链的 `position / z-index / overflow / backdrop-filter`，一次就能定位。
