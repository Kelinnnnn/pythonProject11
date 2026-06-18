# CLAUDE.md

## Project: 智能客服Agent系统 (Intelligent Customer Service Agent)

Full-stack demo: AI-powered e-commerce customer service with RAG knowledge base, tool calling, and a React management console. Prototype using mock business data.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Python 3, FastAPI, Uvicorn |
| Frontend | React 18, TypeScript, Vite 5, Ant Design 5, Tailwind CSS 3, Zustand |
| AI/LLM | DeepSeek API (OpenAI-compatible) via LangChain (`langchain-openai`) |
| Embeddings | `text-embedding-3-small` via DeepSeek, MD5-hash fallback |
| Vector DB | ChromaDB (persistent, `./data/chroma`) |
| Charts | Recharts |
| Animations | framer-motion |

## Directory Structure

```
├── api/main.py              # All FastAPI routes (chat, order, logistics, complaint, product, agent, rag, system)
├── agent/
│   └── customer_service_agent.py  # Custom agent: intent → entities → tool → format → fallback LLM
├── rag/knowledge_base.py    # ChromaDB RAG: FAQ + document collections, hybrid search (vector + keyword)
├── services/
│   ├── llm_service.py       # DeepSeek LLM + embeddings (via LangChain ChatOpenAI/OpenAIEmbeddings)
│   └── mock_services.py     # In-memory mock data: OrderService, LogisticsService, ComplaintService, ProductService
├── tools/service_tools.py   # Tool class + 8 function-calling tools wrapping mock services
├── config.py                # Pydantic BaseSettings from .env
├── frontend/src/
│   ├── api/index.ts         # Axios instance + all API wrappers (chatApi, orderApi, agentApi, ragApi, etc.)
│   ├── pages/               # ChatPage, AgentPage, RAGPage, ModelPage, SystemPage
│   ├── components/          # MainLayout, Sidebar, custom Button (shadcn-style)
│   ├── store/               # 5 Zustand stores: chat, agent, rag, model, system (systemStore uses persist)
│   ├── types/index.ts       # All TypeScript type definitions
│   ├── mock/data.ts         # Frontend mock data for all modules
│   └── utils/index.ts       # Formatting, clipboard, status maps
├── data/chroma/             # ChromaDB persistent storage (auto-created)
├── uploads/                 # Temp file upload directory
├── requirements.txt
├── frontend/package.json
└── .env                     # API_KEY, MODEL_NAME, BASE_URL, CHROMA_DB_PATH, LOG_LEVEL
```

## Commands

```bash
# Backend
pip install -r requirements.txt
python api/main.py                    # Starts on 0.0.0.0:8000

# Frontend (separate terminal)
cd frontend && npm install
npm run dev                           # Vite dev server on port 3000, proxies /api → localhost:8000

# Tests
python test_api.py                    # API integration test
python test_order_query.py            # Order query test
python test_deepseek.py               # LLM connectivity test
```

## Architecture

### Agent Pipeline (custom, not LangChain AgentExecutor)

```
User query → FAQ check (RAG hybrid search, threshold > 0.3)
  ├── matched → return FAQ answer directly
  └── unmatched → intent detection (keyword-based)
                    → entity extraction (regex: ORD*, U*, TRK*, CMP*)
                    → tool execution (dispatch based on intent + entities)
                    → response formatting (domain-specific formatters)
                    → fallback to LLM chat if no data found
```

### Intent Types
`order_query` | `logistics_query` | `complaint_query` | `product_query` | `general_faq`

### API Endpoint Groups
- **`/api/chat`** — Agent chat, conversation history
- **`/api/order`**, **`/api/logistics`**, **`/api/complaint`**, **`/api/product`** — Direct business queries
- **`/api/agent`** — Task logs, KPI stats (success rate, hit rate, accuracy)
- **`/api/rag`** — FAQ CRUD, document upload/search, collection management, vectorize
- **`/api/system`** — Config read/write, log viewer, health check

All responses use `{success: bool, data: ..., message: ...}` wrapper.

### RAG Design
- **FAQ collection**: 12 hardcoded Chinese e-commerce Q&A pairs, indexed in ChromaDB
- **Document collections**: `pre_sale`, `after_sale`, `product`, `activity` — each stores chunked document text
- **Hybrid search**: `(vector_search_score + keyword_search_score) / 2`
- **Document processing**: TXT, PDF (PyPDF2), DOCX (python-docx) → text chunking → embed → store
- **Embedding fallback**: If DeepSeek embedding API fails, falls back to deterministic MD5-hash pseudo-embedding

### Frontend Architecture
- **Routing**: React Router 6, 5 routes: `/chat`, `/agent`, `/rag`, `/model`, `/system`
- **Layout**: `MainLayout` wraps pages with responsive `Sidebar` (256px desktop, animated overlay mobile)
- **State**: Zustand stores initialized with mock data; pages call real API but gracefully degrade
- **Styling**: Ant Design 5 components + Tailwind CSS + custom CSS animations/gradients in `index.css`
- **HTTP**: Axios base URL from `VITE_API_URL` env var, 60s timeout, error toasts via `message.error()`

## Key Conventions

1. **双端同步修改 (IMPORTANT)**: 前端修改必须同时考虑桌面端和移动端，任何UI变更都需要同步修改：
   - `sidebar.tsx` 包含桌面端和移动端两套UI代码（桌面端在`<div className="hidden md:flex">`中，移动端在`<AnimatePresence>`中）
   - `ChatPage.tsx` 包含桌面端会话列表和移动端Drawer抽屉，两边的卡片样式和功能必须保持一致
   - 修改组件样式时，先确认修改的是哪个端，然后同步修改另一个端
   - 测试时需要分别在桌面端和移动端视口下验证效果

2. **Mock data is dual-maintained**: Both backend (`mock_services.py`) and frontend (`mock/data.ts`) have parallel mock data. When adding mock records, update both.
3. **Tool system**: Each tool has a `name`, `description`, Pydantic input schema, and `run()` method. Tools are listed in `get_all_tools()`.
4. **LLM calls**: Always go through `llm_service.chat()` singleton — it wraps `langchain_openai.ChatOpenAI` pointed at DeepSeek. The `deepseek-v4-flash` model is used.
5. **Environment**: Backend `.env` in project root, frontend `.env` in `frontend/`. API key is hardcoded in `.env` (DeepSeek key).
6. **No real database**: All business data is in-memory Python dicts. Only ChromaDB persists (embeddings).
7. **CORS**: Fully open (all origins allowed) for development.

## Constraints

- This is a **prototype/demo** — mock data, no auth, no real database, open CORS
- The agent uses **keyword + regex** intent detection, not LLM-based classification
- ModelPage is a simulated LoRA fine-tuning UI (no actual training)
- Frontend `.env` is committed (not in `.gitignore`)
- `.trae/` directory contains Trae AI assistant config — not project code per se
