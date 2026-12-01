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
description: DeepSeek Harness 的用户气泡换色插件：预设或任意十六进制色，按 WCAG 自动适配文字色，卸载即净。
summary: 给属于你的消息气泡换上喜欢的颜色；AI 回复、工具卡片与思考保持原生。
subtitle:
  - 你的气泡，
  - 你的颜色。
intro: 选一个预设，或填任意十六进制颜色，立即生效并保存。文字颜色按 WCAG 对比度自动计算而不是硬套，设置页展示对比度读数与真实气泡预览；卸载即净，不留下任何颜色残留。
version: 0.1.0-rc.3
icon: 💧
iconColor: "#6f8fd4"
weight: 50
platformSummary: DSH Desktop（在 0.2.2-rc.5 实测）· 预发布
supportLines:
  - DeepSeek Harness Desktop，在 0.2.2-rc.5 验证；Node.js ^22.19.0 || >=24.0.0
  - npm / Release 安装包 / git 源码 / GUI 四种安装渠道；git 渠道需 pnpm ≥10
repository: https://github.com/mycherish/dsh-plugin-cealum-tint
issues: https://github.com/mycherish/dsh-plugin-cealum-tint/issues
installLink:
  url: https://www.npmjs.com/package/dsh-plugin-cealum-tint
  label: 在 npm 查看
screenshot: bubble-preview.webp
screenshotAlt: 深色卡片上，两组浅色用户气泡经箭头过渡为深绿色气泡，文字点随之变白；左下角排列五款预设色块
screenshotCaption: 只换你的气泡，文字色自动跟上。
screenshotNote: 配色示意预览图，非实机截图；实机效果以设置页内的真实气泡预览为准。
featureHeading:
  - 只换我的气泡，
  - 别的都不动。
featureIntro: 配色只落在用户消息气泡这一层；AI 回复、审批卡、未回答的问题卡与输入框保持 DSH 原生外观。
features:
  - title: 预设与任意颜色
    text: 五款预设色开箱即用，也支持 #RGB / #RRGGBB 自定义色，保存前自动归一化，随改随生效。
  - title: WCAG 自动文字色
    text: 按背景色的相对亮度在黑与白间取对比度更优者，设置页实时显示对比度数值，也可手动指定文字色。
  - title: 确认回复同色
    text: 对 AI 确认问题（ask_user_question）提交的回答与手动消息使用同一气泡色；未回答的问题卡、AI 回复与审批卡仍保持原生。
  - title: 真实气泡预览
    text: 设置页用真实气泡组件预览效果，改任何参数即时可见，不用回到会话里反复检查。
  - title: 随主题回退
    text: 优先跟随宿主主题变量，缺失时直接落色不报错；未来宿主调整选择器时回落安全。
  - title: 卸载即净
    text: 卸载按清理契约移除注入的样式与颜色变量，气泡回到原生颜色，不残留配置。
installHeading:
  - 一句话安装，
  - 换色即刻生效。
installNote: 版本 0.1.0-rc.3 为预发布（1.0 前 npm 的 latest 跟随最新 rc）。四种安装渠道均在本机端到端验证；git 源码渠道会在本机构建，首次安装需按 pnpm 提示放行构建一次，详见仓库 README。
faq:
  - question: 这是 DeepSeek 官方插件吗？
    answer: 不是。这是面向 DeepSeek Harness（DSH）的第三方开源插件，通过官方插件机制安装，不修改 DSH 源码。
  - question: 会额外消耗模型 Token 吗？
    answer: 不会。插件只注册一条样式规则和设置页，不调用模型、不读取会话内容、不参与消息渲染，纯样式层工作。
  - question: 会误染 AI 的回复吗？
    answer: 设计上不会。唯一命中的选择器是用户气泡本体；AI 回复、工具卡片、思考块与审批卡都不在作用范围内。
  - question: git 渠道安装报 onlyBuiltDependencies 怎么办？
    answer: pnpm 默认拦截依赖构建脚本。按报错提示在 profile 的 pnpm-workspace.yaml 放行 dsh-plugin-cealum-tint 后重跑同一命令即可；npm 安装包渠道无此步骤。
  - question: 升级或切换版本怎么做？
    answer: 换版本号重跑同一条安装命令即原地升级，不必先卸载；想固定版本就在包名后加 @版本号。
  - question: 想体验全局换色、主题皮肤呢？
    answer: 本插件刻意只做用户气泡的配色一件事，不做全局主题，也不接管渲染管线；这两类需求请交给 DSH 自带的主题系统与其他主题类插件。
closing:
  title: 换个颜色，继续对话。
  text: 从一句话安装开始，气泡立刻变成你的颜色。
disclaimer: 第三方项目，与 DeepSeek 官方无隶属关系。
---

## 安装前确认

宿主范围为本机 **DeepSeek Harness Desktop**，插件在 **DSH `0.2.2-rc.5`** 下完成端到端验收（npm、Release 安装包、git 源码、本地 tarball 四种渠道：安装 → 生效 → 卸载零残留）；Node.js **`^22.19.0 || >=24.0.0`**。不据此承诺其它 DSH 版本与系统组合均已验收，选择器兼容性说明见 [仓库 README](https://github.com/mycherish/dsh-plugin-cealum-tint#readme)。

### 01 · 安装插件

```sh
dsh plugin --profile desktop add dsh-plugin-cealum-tint@0.1.0-rc.3
```

把 `desktop` 换成你实际的 profile 名称。也可以用不带版本号的包名跟随 npm 的 latest（预发布阶段即最新 rc），或在 **设置 → 插件 → 添加第三方插件** 中填写 `dsh-plugin-cealum-tint@0.1.0-rc.3`。

国内网络需要镜像时：

```sh
dsh plugin --profile desktop add dsh-plugin-cealum-tint@0.1.0-rc.3 --registry=https://registry.npmmirror.com
```

镜像可能存在同步延迟。

不走 npm 的离线方式是从 [Releases](https://github.com/mycherish/dsh-plugin-cealum-tint/releases) 下载验证过的安装包：

```sh
dsh plugin --profile desktop add \
  https://github.com/mycherish/dsh-plugin-cealum-tint/releases/download/v0.1.0-rc.3/dsh-plugin-cealum-tint-0.1.0-rc.3.tgz
```

从源码安装（git 渠道）会在本机构建，需要 pnpm ≥10，首次安装会收到 pnpm 的构建放行提示，按 [仓库 README](https://github.com/mycherish/dsh-plugin-cealum-tint#get-it) 的两步放行说明操作后重跑即可。

### 02 · 挑你的颜色

打开 **设置 → 云岫着色**：选预设，或填任意 `#RGB` / `#RRGGBB` 颜色。文字颜色默认按 WCAG 对比度自动在黑与白之间取更优者，也可以切换为手动指定；改任何参数立即生效并保存，预览气泡与对比度读数同步刷新。

### 03 · 边界与兼容

插件只往页面注入一条作用于 `[data-message-bubble]` 的样式规则，不改宿主代码、不接管消息渲染、不写会话数据，即使插件异常也只是失去配色而不是丢消息。设置页的兼容性行会在宿主结构变化时明确提示"未暴露气泡标识，配色未生效"，不会静默失效。DSH 升级后的回归步骤见[仓库维护说明](https://github.com/mycherish/dsh-plugin-cealum-tint#readme)。

### 卸载

```sh
dsh plugin --profile desktop remove dsh-plugin-cealum-tint
```

卸载按清理契约移除注入的样式、颜色变量与 `cealum-tint` 命名空间配置，气泡回到原生颜色；聊天历史与 DSH 数据不受影响。
