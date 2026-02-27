# 🐍 Neon Snake (霓虹贪吃蛇)

一个基于纯前端技术栈打造的**赛博朋克风格**贪吃蛇网页游戏。

## ✨ 特性

- **赛博朋克 UI**: 暗色主题、发光边框、霓虹色调以及背景粒子动画。
- **用户系统**: 支持本地账号注册与登录。
- **游戏数据持久化**: 记录每次登录时间，并保存历史游戏分数。
- **排行榜系统**: 全局高分 Top 10 排行榜。
- **核心游戏体验**: 
  - 动态速度提升（每吃 5 个食物加速）。
  - 流畅的 Canvas 渲染。
  - 游戏结束时的特效反馈（屏幕抖动与红屏闪烁）。
  - 支持 WASD / 方向键及空格键暂停。

## 🛠️ 技术栈

- **HTML5**: 基于 Canvas API 进行游戏渲染。
- **CSS3**: 纯粹的 Vanilla CSS，利用 CSS Variables、Glassmorphism (毛玻璃) 和 Keyframe 动画构建设计系统。
- **JavaScript**: 采用原生 JS，模块化设计（Auth, Game, Storage, Scoreboard, App）。
- **数据存储**: 使用浏览器的 Web Storage API (`localStorage`) 保留所有用户状态和记录。无需部署后端数据库。
- **无依赖项**: 完全 0 依赖，即插即用，无需配置复杂的构建工具（如 Webpack/Vite）。

## 📁 目录结构

```text
tcs/
├── index.html          # 单页应用入口
├── css/
│   └── style.css       # 样式与设计系统
├── js/
│   ├── app.js          # 应用入口路由与交互控制
│   ├── auth.js         # 用户登录/注册模块
│   ├── game.js         # 贪吃蛇核心逻辑与画布渲染
│   ├── scoreboard.js   # 记分板与面板视图更新
│   └── storage.js      # 基于 localStorage 的数据持久化接口
```

## 🚀 本地运行

1. 确保安装了 [Node.js](https://nodejs.org/)。
2. 在项目根目录（该目录所在位置）启动静态服务器，例如使用 `http-server`：
   ```bash
   npx http-server . -p 8080 -c-1
   ```
3. 在浏览器中打开：`http://127.0.0.1:8080` (依实际输出地址而定)。
4. 注册账号并开始游戏！

## ⌨️ 游戏控制

- `W`, `A`, `S`, `D` 或 `上`, `下`, `左`, `右` 箭头键：控制蛇的移动方向。
- `Space` (空格键)：暂停/继续游戏、在弹出层中开始或重新开始游戏。

---
*Created as a playground project showcasing clean vanilla web development with high aesthetic standards.*
