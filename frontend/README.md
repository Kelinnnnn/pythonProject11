# 智能客服Agent管理系统 - 前端

基于 React18 + TypeScript + Ant Design 5 的智能客服后台管理系统。

## 技术栈

- **框架**: React 18 + TypeScript + Vite 5
- **UI组件**: Ant Design 5
- **样式**: Tailwind CSS 3
- **状态管理**: Zustand
- **HTTP客户端**: Axios
- **图表**: Recharts
- **路由**: React Router 6

## 项目结构

```
src/
├── api/              # API请求封装
├── components/       # 公共组件
├── pages/            # 页面组件
│   ├── ChatPage.tsx       # 客服对话工作台
│   ├── AgentPage.tsx      # Agent任务监控
│   ├── RAGPage.tsx        # RAG知识库管理
│   ├── ModelPage.tsx      # LoRA微调控制台
│   └── SystemPage.tsx     # 系统配置
├── store/            # Zustand状态管理
├── types/            # TypeScript类型定义
├── utils/            # 工具函数
├── mock/             # Mock数据
├── App.tsx
└── main.tsx
```

## 快速开始

### 1. 安装依赖

```bash
cd frontend
npm install
```

### 2. 配置后端地址

编辑 `.env` 文件：

```env
VITE_API_URL=http://127.0.0.1:8000
```

确保后端FastAPI服务已在 `http://127.0.0.1:8000` 运行。

### 3. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

### 4. 构建生产版本

```bash
npm run build
```

## 功能模块

### 1. 客服对话工作台
- 左侧会话列表，支持搜索筛选
- 右侧聊天窗口，实时对话
- Agent思考过程折叠展示
- 订单/物流/投诉业务卡片
- 快捷话术按钮

### 2. Agent任务监控
- KPI统计卡片（成功率、命中率等）
- 任务执行链路表格
- 详情抽屉查看ReAct步骤树
- 日志导出功能

### 3. RAG知识库
- FAQ列表增删改查
- 一键批量向量化
- 检索测试（向量+关键词对比）

### 4. LoRA微调控制台
- 训练参数配置
- 实时训练进度
- 损失曲线图表
- 模型推理对比

### 5. 系统配置
- API地址配置
- Mock服务开关
- 系统日志查看
- 主题切换

## 对接后端

前端会自动代理 `/api` 请求到配置的 `VITE_API_URL`。

确保后端提供以下接口：

- `POST /api/chat` - 对话接口
- `GET /api/chat/history` - 历史记录
- `POST /api/order/query` - 订单查询
- `POST /api/logistics/query` - 物流查询
- `POST /api/complaint/query` - 投诉查询
- `POST /api/product/search` - 商品搜索
- `GET /api/health` - 健康检查

## 开发说明

- 全局类型定义在 `src/types/index.ts`
- Zustand stores 统一在 `src/store/` 管理
- Mock数据在 `src/mock/data.ts`，可关闭改为真实API调用
- 样式使用 Tailwind CSS，禁止内联大量 style

## License

MIT