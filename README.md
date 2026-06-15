# 智能客服Agent系统

## 项目简介

面向电商客服场景的智能客服系统，支持：
- 售前咨询（商品查询）
- 订单查询
- 物流跟踪
- 投诉记录

## 技术栈

- **后端框架**: FastAPI
- **对话模型**: DeepSeek API
- **向量数据库**: ChromaDB
- **RAG**: 检索增强问答
- **Agent**: Function Calling 工具调用

## 快速开始

### 1. 配置API密钥

在项目根目录创建 `.env` 文件，配置你的API密钥：

```env
API_KEY=your_deepseek_api_key_here
MODEL_NAME=deepseek-chat
EMBEDDING_MODEL=text-embedding-v2
BASE_URL=https://api.deepseek.com
CHROMA_DB_PATH=./data/chroma
LOG_LEVEL=INFO
```

### 2. 安装依赖

```bash
pip install -r requirements.txt
```

### 3. 启动服务

```bash
python start.py
```

或直接使用uvicorn：

```bash
uvicorn api.main:app --host 0.0.0.0 --port 8000 --reload
```

### 4. 访问服务

- API文档: http://localhost:8000/docs
- 健康检查: http://localhost:8000/api/health

## API接口

### 聊天接口

```bash
POST /api/chat
Content-Type: application/json

{
  "user_query": "查询订单ORD001",
  "user_id": "U1001"
}
```

### 订单查询

```bash
POST /api/order/query
Content-Type: application/json

{
  "order_id": "ORD001"
}
```

### 物流查询

```bash
POST /api/logistics/query
Content-Type: application/json

{
  "order_id": "ORD001"
}
```

### 投诉查询

```bash
POST /api/complaint/query
Content-Type: application/json

{
  "user_id": "U1001"
}
```

### 商品搜索

```bash
POST /api/product/search
Content-Type: application/json

{
  "keyword": "耳机"
}
```

## 功能特点

1. **RAG知识库**: 基于向量检索的FAQ问答
2. **工具调用**: 支持订单、物流、投诉等业务查询
3. **意图识别**: 自动识别用户问题类型
4. **实体提取**: 自动提取订单号、用户ID等关键信息
5. **对话记忆**: 支持多轮对话

## 项目结构

```
├── api/                    # API接口
│   └── main.py
├── agent/                  # Agent核心
│   └── customer_service_agent.py
├── rag/                    # RAG模块
│   └── knowledge_base.py
├── services/                # 业务服务
│   ├── mock_services.py     # Mock数据
│   └── llm_service.py       # LLM服务
├── tools/                   # 工具定义
│   └── service_tools.py
├── config.py               # 配置管理
├── requirements.txt        # 依赖列表
└── start.py                # 启动脚本
```

## 测试用例

运行测试：

```bash
python test_api.py
```

测试内容包括：
- LLM服务连接
- RAG知识库检索
- Agent对话功能
- 工具调用

## 注意事项

1. 确保API密钥配置正确
2. 首次运行会自动初始化RAG知识库
3. ChromaDB数据存储在 `./data/chroma` 目录
