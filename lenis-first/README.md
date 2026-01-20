# Lenis 入门 Demo

这是一个最小可运行的 Lenis（平滑滚动）示例集合：

- Demo1：入门对比（原生 vs Lenis）
- Demo2：进阶联动（Lenis + GSAP ScrollTrigger）
- Demo3：视差作品页（滚动驱动多层位移）
- Demo4：滚动叙事（Scrollytelling）
- Demo5：Section Snap（停下后吸附对齐）
- Demo6：进度条 + 目录高亮
- Demo7：Reveal（元素进入视口动效）
- Demo8：纵向驱动横向画廊（pin + scrub）
- Demo9：滚动容器模式（wrapper/content）

## 对比 Lenis vs 原生

页面右上角可以切换：

- `Lenis 滚动`：滚轮会有明显的缓动/惯性感
- `原生滚动`：浏览器默认滚动（更“直接/硬朗”）

## 进阶：Lenis + GSAP ScrollTrigger

Demo2 演示了 ScrollTrigger 的 `pin + scrub`。

**联动的优势（相对只用 Lenis）**

- Lenis 负责“滚动手感”（平滑/惯性），ScrollTrigger 负责“滚动驱动动画”（触发点、pin、scrub、时间轴、回调、响应式 refresh）
- 你可以用 ScrollTrigger 很轻松做复杂场景：滚动进度条、分段时间轴、吸顶/固定、进入/离开触发、基于滚动的联动动画
- 联动后滚动是 Lenis 的节奏，但动画触发/计算由 ScrollTrigger 接管，更稳定也更好组织

## 运行

```bash
npm i
npm run dev
```

## 你可以从哪里开始看

- 入口页：`index.html`（选择 Demo1/Demo2）
- Demo1：`demo1/index.html` + `src/demo1/main.js`
- Demo2：`demo2/index.html` + `src/demo2/main.js`
- Demo3：`demo3/index.html` + `src/demo3/main.js`
- Demo4：`demo4/index.html` + `src/demo4/main.js`
- Demo5：`demo5/index.html` + `src/demo5/main.js`
- Demo6：`demo6/index.html` + `src/demo6/main.js`
- Demo7：`demo7/index.html` + `src/demo7/main.js`
- Demo8：`demo8/index.html` + `src/demo8/main.js`
- Demo9：`demo9/index.html` + `src/demo9/main.js`
- 样式：`src/style.css`

## 本仓库的额外说明

你给的 “Superpowers bootstrap” 路径在当前机器上未安装（`%USERPROFILE%\\.codex\\superpowers` 目录不存在），所以我无法执行该脚本；不影响本 Demo 的创建与运行。
