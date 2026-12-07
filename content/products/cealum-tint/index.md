---
title: Cealum Tint
date: "2026-11-28T23:00:00+08:00"
draft: false
type: products
hiddenFromHomePage: true
aliases:
  - "/cealum-tint/"
license: MIT 开源
brandName: 云岫着色
eyebrow: CEALUM TINT
description: DeepSeek Harness 的用户气泡与输入区换色插件：五款预设或任意十六进制色，按 WCAG 自动适配文字色，卸载即净。
summary: 给你自己的消息气泡和输入区换上喜欢的颜色；AI 回复、工具卡片与思考保持原生。
subtitle:
  - 你的气泡，
  - 你的颜色。
intro: 选一个预设，或填任意十六进制颜色：已发送的气泡换成你的颜色，输入区还能单独着色（关闭 / 跟随气泡 / 自定义）。文字颜色按 WCAG 对比度自动计算而不是硬套，设置页同时预览气泡与输入框；卸载即净，不留下任何颜色残留。
version: 0.1.0-rc.5
icon: 💧
iconColor: "#6f8fd4"
weight: 50
platformSummary: DSH Desktop 与 Web（在 0.2.2-rc.5 实测）· 预发布
supportLines:
  - DeepSeek Harness Desktop 或 Web，在 0.2.2-rc.5 验证；Node.js ^22.19.0 || >=24.0.0
  - "Desktop 在侧栏「插件」页安装（CLI 被拒）；Web 另有可用的 dsh plugin 命令"
repository: https://github.com/mycherish/dsh-plugin-cealum-tint
issues: https://github.com/mycherish/dsh-plugin-cealum-tint/issues
installLink:
  url: https://www.npmjs.com/package/dsh-plugin-cealum-tint
  label: 在 npm 查看
screenshot: chat-preview.webp
screenshotAlt: "深色 DSH 会话实机截图：右上角是琥珀色的用户气泡「会写 bug 吗」，气泡文字自动转为深色；下方是保持原生配色的 AI 回复，底部输入卡片带一层蓝色洗色"
screenshotCaption: 气泡和输入区换色，AI 回复保持原样。
screenshotNote: 实机截图（DeepSeek Harness 0.2.2-rc.5，深色主题）；已裁去与配色无关的状态行、工具条与插件徽标。
featureHeading:
  - 换你的气泡，
  - 也给输入区上色。
featureIntro: 配色落在你自己的消息气泡与输入卡片上；AI 回复、审批卡、未回答的问题卡保持 DSH 原生外观。
features:
  - title: 预设与任意颜色
    text: "五款预设——深绿、海洋蓝、紫罗兰、琥珀、石墨灰——开箱即用；也支持 #RGB / #RRGGBB 自定义色，保存前自动归一化为大写，随改随生效。"
  - title: 输入区独立配色
    text: 输入框与已发送气泡彻底解耦：关闭 / 跟随气泡 / 自定义三档。洗色叠在宿主自己的输入底色上——浅色 14%、深色 28%，描边 30% / 45%，两套主题都保留原有质感；光标保持系统色。
  - title: 输入区色板
    text: 选「自定义」时直接给五个可点选色块，色块画的是输入区真正渲染出的洗色结果，而不是原始色值；「用气泡的颜色」一键取色，精确色号仍在十六进制框里填。
  - title: WCAG 自动文字色
    text: 按背景色的相对亮度在黑与白之间取对比度更优者，设置页实时显示 AA / AAA 读数，也可以手动指定文字色。
  - title: 确认回复同色
    text: 对 AI 确认问题（ask_user_question）提交的回答与手动消息使用同一气泡色；未回答的问题卡、AI 回复与审批卡仍保持原生。
  - title: 真实预览
    text: 预览复用聊天气泡与输入卡片的真实标记，气泡 / 输入框分组、预览吸顶，顶部一行状态摘要与「恢复默认」；改任何参数即时可见，不用回到会话里反复检查。
  - title: 卸载即净
    text: 卸载按清理契约移除注入的样式、颜色变量与 cealum-tint 命名空间配置，气泡与输入区回到原生颜色，不残留配置。
installHeading:
  - 装好它，
  - 换个颜色。
installNote: 版本 0.1.0-rc.5 为预发布（1.0 前 npm 的 latest 跟随最新 rc）。Desktop 在应用内「插件」页安装，CLI 会被拒绝；Web 另外可以用 dsh plugin 命令。更新方式取决于插件最终存成了什么依赖，见下方「更新」。
faq:
  - question: 这是 DeepSeek 官方插件吗？
    answer: 不是。这是面向 DeepSeek Harness（DSH）的第三方开源插件，通过官方插件机制安装，不修改 DSH 源码。
  - question: 输入区的颜色会影响已发送的气泡吗？
    answer: 不会。输入区着色只作用于输入卡片，已发送气泡由另一条规则负责，两套颜色各存各的字段；改输入区不动气泡，反之亦然。
  - question: 为什么光标不跟着变色？
    answer: 这是刻意的。自选色在深色输入底上只有 1.88:1，低于非文本 3:1 的底线，打字时难以跟随；光标保持系统色，清晰优先于装饰。
  - question: 会额外消耗模型 Token 吗？
    answer: 不会。插件只注册几条样式规则和设置页，不调用模型、不读取会话内容、不参与消息渲染，纯样式层工作。
  - question: 会误染 AI 的回复吗？
    answer: 设计上不会。命中的只有用户气泡本体、已回答的确认回复与输入卡片；AI 回复、工具卡片、思考块与审批卡都不在作用范围内。
  - question: 桌面端为什么不能用 dsh plugin 命令安装？
    answer: desktop profile 由 Electron 应用独占管理，CLI 会直接报错「profile "desktop" is managed exclusively by the Electron application」。这条限制只属于 desktop，Web 与其他自建 profile 都可以用 CLI。
  - question: git 渠道安装报 onlyBuiltDependencies 怎么办？
    answer: pnpm 默认拦截依赖构建脚本。按报错提示在 profile 的 pnpm-workspace.yaml 放行 dsh-plugin-cealum-tint 后重跑同一命令即可；npm 安装包渠道无此步骤。
  - question: 升级或切换版本怎么做？
    answer: 先看它存成了什么依赖：注册表 spec 在「插件 ▸ 已安装 ▸ 版本」里更新，固定到完整提交的 git spec 走「发现」，link:、本地目录、.tgz 与分支标签只能卸载重装。预发布版本要在「版本」区块打开「显示预发布版本」。
  - question: 想体验全局换色、主题皮肤呢？
    answer: 本插件刻意只做用户气泡与输入区的配色一件事，不做全局主题，也不接管渲染管线；这两类需求请交给 DSH 自带的主题系统与其他主题类插件。
closing:
  title: 换个颜色，继续对话。
  text: 从一句话安装开始，气泡和输入区立刻变成你的颜色。
disclaimer: 第三方项目，与 DeepSeek 官方无隶属关系。
---

## 安装前确认

宿主为 **DeepSeek Harness Desktop** 或 **DeepSeek Harness Web**，插件在 **DSH `0.2.2-rc.5`** 下完成端到端验收；Node.js **`^22.19.0 || >=24.0.0`**。推荐的 npm 渠道包内自带构建产物，不需要本地构建，也不需要 pnpm。不据此承诺其它 DSH 版本与系统组合均已验收，选择器兼容性说明见 [仓库 README](https://github.com/mycherish/dsh-plugin-cealum-tint#readme)。

### 01 · 在应用里安装

打开**侧栏「插件」▸「添加插件」**，输入框填下面任意一种：

- `dsh-plugin-cealum-tint`——npm 包名，装最新 rc；固定版本就填 `dsh-plugin-cealum-tint@0.1.0-rc.5`。
- Release 安装包直链——从 [Releases](https://github.com/mycherish/dsh-plugin-cealum-tint/releases) 取 `dsh-plugin-cealum-tint-0.1.0-rc.5.tgz` 的完整地址，不经过安装源。
- `https://github.com/mycherish/dsh-plugin-cealum-tint`——git 仓库，会在本机构建，见本节末尾的放行步骤。
- 本地目录——改源码时用。

Desktop 请**不要**用 `dsh plugin --profile desktop ...`：desktop profile 由 Electron 应用独占管理，CLI 会直接报错——

```text
error: profile "desktop" is managed exclusively by the Electron application
```

这条限制只属于 `desktop` 这一个 profile。Web profile 除了同一个「插件」页面，也可以走 CLI：

```sh
dsh plugin --profile web add dsh-plugin-cealum-tint
```

两个入口写进 profile 的是同一种依赖，更新方式因此一致。国内网络需要镜像时，仅非 desktop profile 的 CLI 可加 `--registry`：

```sh
dsh plugin --profile web add dsh-plugin-cealum-tint \
  --registry=https://registry.npmmirror.com
```

镜像可能存在同步延迟。git 渠道会在本机构建 `index.js` / `client.js`，需要 pnpm ≥10：首次安装通常失败并打印 `ERR_PNPM_GIT_DEP_PREPARE_NOT_ALLOWED`，按提示在所装 profile 的 `pnpm-workspace.yaml`（desktop 为 `~/.dsh/profiles/desktop/`，web 为 `~/.dsh/profiles/web/`）里放行一次，再回到「添加插件」重填同一个地址。

```yaml
# pnpm 10 的键名是 onlyBuiltDependencies；更新的 pnpm 会打印 allowBuilds
onlyBuiltDependencies:
  - "dsh-plugin-cealum-tint"
```

不想碰构建就用 npm 渠道——包内已带构建产物。

### 02 · 挑你的颜色

**设置 ▸ 云岫着色**：页面按「消息气泡 / 输入框」分组，预览吸顶，顶部一行状态摘要。

- **气泡**：五款预设——深绿 `#2C6732`、海洋蓝 `#245B82`、紫罗兰 `#604B83`、琥珀 `#805B26`、石墨灰 `#414141`；也可以填任意 `#RGB` / `#RRGGBB`。文字色默认按 WCAG 对比度在黑与白之间取更优者，可切换为手动指定，读数以 AA / AAA 显示。
- **输入框**：关闭 / 跟随气泡 / 自定义三档。选「自定义」时直接给五个可点选色块，色块画的是输入区真正渲染出的洗色结果（宿主输入底色叠 14% 浅色 / 28% 深色洗色，描边 30% / 45%）；「用气泡的颜色」可一键取色，精确色号仍在「其它…」的十六进制框里填。光标刻意保持系统色。

改任何参数立即生效并自动保存（写入 profile 的用户配置层，重启后保持），预览气泡与对比度读数同步刷新。

### 03 · 更新

有没有「更新」按钮，取决于插件在 profile 里**存成了什么依赖**，而不是你从哪个入口装的：

- 注册表 spec（如 `"dsh-plugin-cealum-tint": "^0.1.0-rc.5"`）：**侧栏「插件」▸「已安装」▸ 打开插件 ▸「版本」▸「更新」**。
- 固定到完整 40 位提交的 git spec：走「发现」标签页。
- `link:`、本地目录、`.tgz` 文件、git 分支或标签：没有更新按钮，卸载后重装。

本项目发布的每个版本都是预发布，记得在「版本」区块打开**显示预发布版本**，否则摘要只考虑最新的非预发布版本，会显示「已是最新」。应用只能管理自己所在的 profile：Desktop 管 `~/.dsh/profiles/desktop/`，`dsh web` 管 `~/.dsh/profiles/web/`。非 desktop profile 的 CLI 也能把版本往前推：

```sh
dsh plugin --profile web add dsh-plugin-cealum-tint@0.1.0-rc.5
```

更新是先删掉已安装的副本再装目标版本；删掉之后安装失败，插件会处于未安装状态。

### 04 · 边界与兼容

插件只往页面注入四条样式表：手动气泡（`div[data-message-bubble]`）、确认流程已回答的回复、输入卡片（`[data-composer-card]`，按 `body[data-ds-dark-theme]` 分主题），以及自己的设置页样式。所有标签都带 `data-plugin="cealum-tint"`，卸载按清理契约逐个移除。它不改宿主代码、不接管消息渲染、不写会话数据，即使插件异常也只是失去配色而不是丢消息。

兼容性自检是事件驱动的：等第一条真实用户气泡出现才算数，未观察到时设置页显示「等待中」；某个 DSH 版本不再带用户气泡标识时，会明确提示「未暴露气泡标识，配色未生效」，不会静默失效。DSH 升级后的回归步骤见[仓库维护说明](https://github.com/mycherish/dsh-plugin-cealum-tint#readme)。

### 卸载

**侧栏「插件」▸「已安装」▸ 卸载**；非 desktop profile 也可以用 CLI：

```sh
dsh plugin --profile web remove dsh-plugin-cealum-tint
```

卸载按清理契约移除注入的样式、颜色变量与 `cealum-tint` 命名空间配置，气泡与输入区回到原生颜色；聊天历史与 DSH 数据不受影响。
