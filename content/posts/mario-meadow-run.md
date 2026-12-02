---
title: "做了个小游戏：Mario · Meadow Run"
date: 2026-12-02T14:10:00+08:00
draft: false
categories: ["作品"]
tags: ["小游戏", "Canvas", "Hugo"]
description: "一个纯 Canvas 手写的横版草地冒险小游戏：跨过山丘、收集金币、抵达远方那面旗帜。现在可以直接在浏览器里玩。"
featuredImagePreview: "/images/games/mario-preview.png"
---

一直在写后端和工程工具，偶尔想换个手感：不接框架、不装依赖，只用一个 HTML 文件做点能玩的东西。于是有了这个横版小游戏。

<!--more-->

<p><a class="play-cta" href="/games/mario/">开始冒险 <span class="play-cta-arrow" aria-hidden="true">→</span></a></p>

<figure class="game-shot">
  <img src="/images/games/mario-gameplay.png" alt="Mario · Meadow Run 游戏画面：草甸、金币、砖块与蘑菇敌人" loading="lazy">
  <figcaption>跨过山丘，收集金币，抵达远方那面旗帜。</figcaption>
</figure>

## 玩法

- **移动**：`←` `→` 或 `A` `D`
- **跳跃**：`Space`、`↑` 或 `W`；先起跳再松手可以微调跳跃高度
- **重玩**：`R`
- **全屏**：点右上角的 ⛶ 可切到全屏（桌面与 iPad 生效），画面始终等比缩放不变形；手机横屏时画面自动铺满屏幕，控制键悬浮在左右下角
- **iPhone 提示**：iPhone 的 Safari 暂不支持网页全屏（点 ⛶ 只会给出提示）：用「分享 → 添加到主屏幕」把游戏装到桌面；主屏幕打开后横屏即自动全屏，无需再点按钮，⛶ 也会自动隐藏

目标是走到关卡终点那面旗帜。路上有金币、砖块、浮空平台，还有会来回巡逻的蘑菇——碰到它们会丢失进度，收集金币能加分。顶部的进度条显示旅程走到了哪一段，右上角可以在明暗之间切换，这个选择会记在本地。

## 它是怎么做出来的

整个游戏是**一个 56 KB 的 HTML 文件**：没有构建步骤、没有 npm 包、没有图片素材、没有音频文件，图形全部由 Canvas 2D 现场绘制，`requestAnimationFrame` 驱动固定步长（1/60 秒）的逻辑帧。

几个实现上比较在意的点：

1. **手感**：跳跃带缓冲（jump buffer）和土狼时间（coyote time），落地有压扁回弹，踩到蘑菇、吃到金币有粒子与飘字反馈。
2. **建筑式美术**：天空、远山、草坡、云、砖块都是一层层矢量绘制，配色跟着明暗主题走，不需要任何位图资源。
3. **无障碍与降级**：`prefers-reduced-motion` 下动效收敛，按钮有 `:focus-visible` 描边，画布带 `aria-label`。
4. **零网络请求**：断网也能玩，首屏只加载一个文档。

## 怎么部署到 GitHub Pages

这个站点是 Hugo 生成的静态站，游戏本身又是不需要构建的单文件，所以直接放进 `static/` 目录就行——Hugo 会原样拷贝到产物里，不经过任何模板处理：

```text
static/games/mario/index.html   →   https://mycherish.github.io/games/mario/
```

推送后由现有的 GitHub Actions 工作流构建并发布，不需要额外的服务端，也不用改任何打包配置。

有两点值得记一笔：静态页不参与 Hugo 的站内搜索索引和 sitemap，所以我在顶部菜单加了「游戏」入口，并写下这篇文章把它链进来；页面里也补了一条返回博客的链接，免得进来之后只能靠浏览器后退键。

## 尾巴

做完这个，最直观的感受是：能在浏览器里一行命令之外随手打开的东西，比想象中更值得存在。后面想再做一个竖版跑酷或者弹球，把同一套手感参数复用起来。

现在就去 [草甸上跑一段](/games/mario/) 吧。
