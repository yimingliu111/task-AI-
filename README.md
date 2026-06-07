# TaskFlow - 全栈看板待办应用

> 面向个人与团队的任务管理工具，支持看板拖拽、AI 智能拆解、数据可视化。

## 功能

- **看板视图** — 拖拽式 Kanban，三列状态切换（dnd-kit）
- **数据看板** — 完成趋势、优先级分布、项目进度（Recharts）
- **AI 智能拆解** — 一句话拆解为子任务（GLM / DeepSeek）
- **任务列表** — 传统视图 + 筛选 + AI 拆解
- **暗色主题** — CSS 变量驱动，一键切换

## 技术栈

**前端**: React 19 · TypeScript 5.8 · Vite 8 · React Router v7 · @dnd-kit · Recharts
**后端**: Express 4 · SQL.js (WASM SQLite) · Zod · tsx

## 快速启动

```bash
# 安装依赖
npm install && cd client && npm install && cd ../server && npm install && cd ..

# 启动全栈开发
npm run dev

# 前端 → http://localhost:5173
# 后端 → http://localhost:3001
```

## API

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/tasks` | 获取任务 (`?status=todo`) |
| POST | `/api/tasks` | 创建任务 |
| PATCH | `/api/tasks/:id` | 更新任务 |
| DELETE | `/api/tasks/:id` | 删除任务 |
| GET | `/api/tasks/stats` | 统计数据 |

## 项目结构

```
├── client/src/
│   ├── context/        TaskContext, ThemeContext
│   ├── hooks/          useLocalStorage, useApiSettings
│   ├── services/       API 调用, AI 拆解
│   ├── pages/          BoardPage, DashboardPage, ListPage
│   └── components/     KanbanBoard, Layout, Charts...
├── server/src/
│   ├── index.ts        Express 入口
│   ├── db.ts           SQLite (WASM)
│   └── routes/tasks.ts RESTful API
└── .env                环境变量
```

## License

MIT
