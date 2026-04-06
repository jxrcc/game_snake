# Snake Game (TypeScript + Canvas)

一个基于 **Vite + TypeScript + HTML5 Canvas** 实现的贪吃蛇小游戏。  
支持键盘与移动端触控操作，包含计分、难度提升、最高分持久化、开始倒计时和结束动画。

## 功能特性

- 基础玩法：移动、吃食物、变长、撞墙/撞自己结束
- 分数系统：吃到食物 +10 分
- 难度系统：随分数提升自动加速
- 最高分：`localStorage` 本地持久化
- 交互控制：
  - 键盘：方向键 / WASD
  - 功能键：空格暂停、`R` 重开
  - 移动端：滑动 + 虚拟方向按钮
- 视觉反馈：
  - 开始倒计时（3-2-1）
  - 游戏结束轻微抖动动画
  - 食物闪烁效果
  - 蛇头方向眼睛

## 技术栈

- [Vite](https://vite.dev/)
- TypeScript（strict）
- HTML5 Canvas
- 原生 CSS（响应式与移动端适配）

## 快速开始

### 1) 安装依赖

```bash
npm install
```

### 2) 启动开发环境

```bash
npm run dev
```

默认访问地址：

- `http://localhost:5173/`

### 3) 构建生产版本

```bash
npm run build
```

构建产物位于：

- `dist/`

## 操作说明

- `↑ ↓ ← →` 或 `W A S D`：控制方向
- `Space`：暂停 / 继续
- `R`：重新开始
- 点击「开始 / 暂停 / 重开」按钮：同等功能
- 移动端可使用屏幕方向按钮或滑动手势控制

## 项目结构

```text
.
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── public/
└── src/
    ├── main.ts
    ├── game.ts
    ├── state.ts
    ├── renderer.ts
    ├── input.ts
    ├── hud.ts
    ├── snake.ts
    ├── food.ts
    ├── collision.ts
    ├── difficulty.ts
    ├── constants.ts
    ├── types.ts
    └── style.css
```

## 后续计划（可选）

- 音效与背景音乐
- 开始/结束过渡动画增强
- 排行榜（本地或云端）
- 游戏参数自定义（棋盘大小、初始速度）
- PWA 离线支持

## License

MIT
