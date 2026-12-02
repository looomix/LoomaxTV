<h1 align="center">
  <img src="./public/favicon.svg" alt="LoomaxTV Logo" width="72"/><br/>
  LoomaxTV
</h1>

<p align="center">
  视频搜索聚合与播放前端 · 多源搜索 · TMDB 匹配 · 可选 D1 云端同步
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache%202.0-blue" alt="License"/></a>
  <img src="https://img.shields.io/badge/node-%3E%3D20-brightgreen" alt="Node.js >=20"/>
  <img src="https://img.shields.io/badge/pnpm-%3E%3D10-blue" alt="pnpm >=10"/>
  <img src="https://img.shields.io/badge/react-19-61dafb" alt="React 19"/>
</p>

## 功能

- **聚合搜索**：并发搜索多个视频源，实时展示进度、成功源数与分页结果，支持按源筛选。
- **智能匹配**：接入 TMDB，按标题、年份、季数自动匹配各源片单，支持跨源切换并保持播放进度。
- **播放体验**：基于 Artplayer + hls.js，支持选集分页、倍速、记住进度、自动下一集、移动端手势与小窗播放。
- **个人数据**：收藏、观看历史、搜索历史、评分与标签管理，支持导入导出。
- **源管理**：手动添加、批量导入、订阅远程源并定时刷新，内置健康检查与代理配置。
- **可选云端存储**：部署到 Cloudflare Pages 并绑定 D1 后，数据可跨设备同步；默认使用本地存储。

## 技术栈

React 19 · TypeScript · Vite 6 · Zustand · Tailwind CSS · Artplayer · hls.js · TMDB API · Cloudflare D1

## 本地运行

```bash
pnpm install
cp .env.example .env
pnpm dev
```

构建与检查：

```bash
pnpm build      # 类型检查 + 生产构建
pnpm test       # 单元测试
pnpm lint       # ESLint
```

## 部署

支持 Docker、Vercel、Netlify 与 Cloudflare Pages。完整步骤见 [部署指南](docs/deployment.md)。

Cloudflare Pages + D1 简要流程：

1. 在 Cloudflare 创建 D1 数据库，执行 [`db/schema.sql`](db/schema.sql)。
2. Pages 项目绑定 D1，变量名为 `DB`。
3. 重新部署。应用会自动探测 `/api/storage` 并切换到 D1；也可用 `LMAX_STORAGE_TYPE=d1` 强制启用。

## 目录结构

```
src/
  app/          # 入口、路由、布局
  features/     # 首页、搜索、媒体详情、播放器、收藏、历史、设置
  shared/       # 通用组件、hooks、store、配置与工具
packages/
  cms-core/     # 视频源聚合 SDK（搜索、详情、播放地址解析、代理适配）
functions/      # Cloudflare Pages Functions（D1 存储接口）
```

## 免责声明

本项目仅提供视频搜索与播放的**前端源代码**，不提供、不托管、不分发任何影视内容，也不内置任何视频源。所有内容均来自使用者自行配置的第三方接口，使用者应确保其使用行为符合当地法律法规并自行承担相关责任。代码按「现状」提供，不附带任何明示或暗示的担保。

## 许可

[Apache License 2.0](LICENSE)
