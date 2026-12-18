---
title: "做了个小游戏：Mario · Beyond Dimensions"
date: 2026-12-02T14:10:00+08:00
draft: false
categories: ["作品"]
tags: ["小游戏", "Canvas", "Hugo"]
description: "从手绘草甸穿越到三维森林。跨过河流，收集金币，找到山顶的传送门。双击单个 HTML 文件即可离线游玩。"
featuredImagePreview: "/images/games/mario-preview.png"
---

一直在写后端和工程工具，偶尔想换个手感：不接框架、不装依赖，只用一个 HTML 文件做点能玩的东西。于是有了 Meadow Run。跨维度冒险沿用它的草甸关和角色手感，让旅程从一扇石门继续进入三维森林。

<!--more-->

<p><a class="play-cta" href="/games/">开始冒险 <span class="play-cta-arrow" aria-hidden="true">→</span></a></p>

<figure class="game-shot">
  <img src="/images/games/mario-gameplay.png" alt="Mario · Meadow Run 游戏画面：草甸、金币、砖块与蘑菇敌人" loading="lazy">
  <figcaption>初版 Meadow Run 的草甸画面。新版沿用同一条路线，终点现在是一扇古老石门。</figcaption>
</figure>

## 玩法

- **草甸**：用 `←`、`→` 或 `A`、`D` 移动，用 `Space`、`↑` 或 `W` 跳跃。松开跳跃键可以缩短跳跃。走进终点的石门即可进入森林。
- **森林**：用 `WASD` 移动，点击场景捕获鼠标转向，也可以按住鼠标拖动视角。`Space` 跳跃，`Shift` 奔跑，`Esc` 暂停。沿小径过木桥，向左去遗迹。跳上两级石台踩亮符文，山顶传送门就会开启。
- **观测站**：穿过山顶门后，靠近黄铜控制台按 `E` 切换双桥位，可预览拉杆路线和金币路线。走进投影门后，拉杆路线先过低梁，再长按跳跃登上高台。金币路线可从两端的投影门按 `E` 返回。
- **雾海渡口**：在观测站结算画面选择「前往雾海渡口」。在岸边按 `E` 点亮提灯走栈道，在中途平台按 `E` 熄灯走浮石。到灯塔再按 `E` 挂上提灯。
- **手机**：横屏时游戏铺满可用画面。草甸用方向键和跳跃键，森林用左侧摇杆、右侧滑动和跳跃、奔跑键。iPhone 可以通过 Safari 的「分享 → 添加到主屏幕」以独立窗口打开。
- **重玩与存档**：在草甸按 `R` 重玩。森林过桥后自动保存对岸检查点，掉落、刷新或从暂停菜单重试时会回到对岸，金币和符文进度都会保留。进入观测站和投影门也会存档。

## 它是怎么做出来的

游戏仍然是一个 HTML 文件。第一关用 Canvas 2D 绘制角色、地形和纸纹。穿过石门时镜头先拉近，画面在柔和的淡出中交给 WebGL，接着展开森林的第一人称视野。

森林的地形、房屋、树木和石门都由本地代码生成。移动、重力和碰撞使用同一套三维坐标。场景几何合并上传，触屏设备限制渲染分辨率。图形、音效和存档全部在浏览器内运行。

## 怎么部署到 GitHub Pages

游戏现在住在独立的 [`caelum-beyond-dimensions`](https://github.com/mycherish/caelum-beyond-dimensions) 仓库里，用自己的 GitHub Actions 工作流发布到 GitHub Pages 的项目站：

```text
https://mycherish.github.io/caelum-beyond-dimensions/
```

这个博客（Hugo 静态站）只保留 [游戏目录](/games/) 里的入口卡片，不再存放游戏文件。推送博客后，原有的工作流照常构建发布。

有两点值得记一笔：独立仓库发布的游戏页不参与博客的站内搜索索引和 sitemap，所以顶部菜单的「游戏」先进入游戏目录，再从卡片进入游戏；游戏页里也补了一条返回游戏目录的链接，免得进来之后只能靠浏览器后退键。

可以从 [游戏目录](/games/) 开始冒险。保存页面的 HTML 文件后，也可以在支持 WebGL 的浏览器里离线打开。
