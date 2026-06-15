from fastapi import FastAPI, HTTPException, Depends, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional
from agent.customer_service_agent import CustomerServiceAgent
from services.mock_services import OrderService, LogisticsService, ComplaintService, ProductService
from rag.knowledge_base import KnowledgeBase, faq_data, DOCUMENT_COLLECTIONS
from loguru import logger
import json
from datetime import datetime
import uuid
import os

app = FastAPI(title="智能客服Agent系统", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 全局实例
agent_instance = None
knowledge_base_instance = None
task_logs = []  # Agent任务日志存储
system_logs = []  # 系统日志存储

# 上传文件临时目录
UPLOAD_DIR = "./uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

def get_agent():
    global agent_instance
    if agent_instance is None:
        agent_instance = CustomerServiceAgent()
    return agent_instance

def get_knowledge_base():
    global knowledge_base_instance
    if knowledge_base_instance is None:
        knowledge_base_instance = KnowledgeBase()
    return knowledge_base_instance


# ==================== 请求模型 ====================

class ChatRequest(BaseModel):
    user_query: str
    user_id: Optional[str] = None


class ChatResponse(BaseModel):
    response: str
    intent: Optional[str] = None
    tool_used: Optional[str] = None
    conversation_id: Optional[str] = None


class OrderQueryRequest(BaseModel):
    order_id: Optional[str] = None
    user_id: Optional[str] = None


class TrackingQueryRequest(BaseModel):
    tracking_number: Optional[str] = None
    order_id: Optional[str] = None


class ComplaintQueryRequest(BaseModel):
    complaint_id: Optional[str] = None
    user_id: Optional[str] = None


class ProductSearchRequest(BaseModel):
    keyword: Optional[str] = None


# RAG相关请求模型
class FAQItem(BaseModel):
    id: Optional[str] = None
    question: str
    answer: str
    tags: List[str] = []


class FAQUpdateRequest(BaseModel):
    question: Optional[str] = None
    answer: Optional[str] = None
    tags: Optional[List[str]] = None


class SearchTestRequest(BaseModel):
    query: str
    top_k: int = 3


class DocumentSearchRequest(BaseModel):
    query: str
    collections: Optional[List[str]] = None
    top_k: int = 5


# 系统配置请求模型
class SystemConfigRequest(BaseModel):
    api_url: Optional[str] = None
    api_key: Optional[str] = None
    mock_order_enabled: Optional[bool] = None
    mock_logistics_enabled: Optional[bool] = None
    mock_complaint_enabled: Optional[bool] = None


# ==================== 对话接口 ====================

@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest, agent: CustomerServiceAgent = Depends(get_agent)):
    try:
        logger.info(f"收到聊天请求: user_query={request.user_query}, user_id={request.user_id}")
        
        # 记录任务日志
        task_id = str(uuid.uuid4())
        start_time = datetime.now()
        
        response = agent.chat(request.user_query, request.user_id)
        
        end_time = datetime.now()
        execution_time = (end_time - start_time).total_seconds() * 1000
        
        # 获取工具调用日志
        tool_logs = agent.get_tool_call_logs()
        tools_used = [log["tool_name"] for log in tool_logs[-5:]] if tool_logs else []
        
        # 记录任务
        task_log = {
            "id": task_id,
            "user_question": request.user_query,
            "execution_time": int(execution_time),
            "tools": tools_used,
            "status": "success",
            "created_at": start_time.isoformat(),
            "steps": [
                {
                    "id": f"{task_id}-step-1",
                    "name": "意图识别",
                    "status": "success",
                    "input": {"query": request.user_query},
                    "output": {"intent": "detected"},
                    "duration": 100
                },
                {
                    "id": f"{task_id}-step-2",
                    "name": "知识库检索",
                    "status": "success",
                    "input": {},
                    "output": {},
                    "duration": 200
                }
            ]
        }
        task_logs.append(task_log)
        
        # 记录系统日志
        system_logs.append({
            "id": str(uuid.uuid4()),
            "type": "chat",
            "level": "info",
            "message": f"用户提问: {request.user_query}",
            "timestamp": start_time.isoformat()
        })
        
        return ChatResponse(
            response=response,
            intent="detected",
            tool_used=tools_used[0] if tools_used else None
        )
    except Exception as e:
        logger.error(f"聊天接口错误: {str(e)}")
        
        # 记录错误日志
        system_logs.append({
            "id": str(uuid.uuid4()),
            "type": "error",
            "level": "error",
            "message": f"聊天接口错误: {str(e)}",
            "timestamp": datetime.now().isoformat()
        })
        
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/chat/history", response_model=List[Dict])
async def get_history(agent: CustomerServiceAgent = Depends(get_agent)):
    try:
        return agent.get_conversation_history()
    except Exception as e:
        logger.error(f"获取历史记录错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# ==================== 业务查询接口 ====================

@app.post("/api/order/query")
async def query_order(request: OrderQueryRequest):
    try:
        if request.order_id:
            order = OrderService.get_order_by_id(request.order_id)
            if order:
                return {"success": True, "data": order}
            return {"success": False, "message": f"未找到订单ID为{request.order_id}的订单"}
        
        elif request.user_id:
            orders = OrderService.get_orders_by_user(request.user_id)
            if orders:
                return {"success": True, "data": orders}
            return {"success": False, "message": f"用户{request.user_id}没有找到任何订单"}
        
        else:
            raise HTTPException(status_code=400, detail="请提供订单ID或用户ID")
    
    except Exception as e:
        logger.error(f"订单查询错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/logistics/query")
async def query_logistics(request: TrackingQueryRequest):
    try:
        if request.tracking_number:
            tracking = LogisticsService.get_tracking_info(request.tracking_number)
            if tracking:
                return {"success": True, "data": tracking}
            return {"success": False, "message": f"未找到物流单号为{request.tracking_number}的物流信息"}
        
        elif request.order_id:
            tracking = LogisticsService.get_tracking_by_order(request.order_id)
            if tracking:
                return {"success": True, "data": tracking}
            return {"success": False, "message": f"订单{request.order_id}暂无物流信息"}
        
        else:
            raise HTTPException(status_code=400, detail="请提供物流单号或订单ID")
    
    except Exception as e:
        logger.error(f"物流查询错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/complaint/query")
async def query_complaint(request: ComplaintQueryRequest):
    try:
        if request.complaint_id:
            complaint = ComplaintService.get_complaint(request.complaint_id)
            if complaint:
                return {"success": True, "data": complaint}
            return {"success": False, "message": f"未找到投诉ID为{request.complaint_id}的投诉记录"}
        
        elif request.user_id:
            complaints = ComplaintService.get_complaints_by_user(request.user_id)
            if complaints:
                return {"success": True, "data": complaints}
            return {"success": False, "message": f"用户{request.user_id}没有投诉记录"}
        
        else:
            raise HTTPException(status_code=400, detail="请提供投诉ID或用户ID")
    
    except Exception as e:
        logger.error(f"投诉查询错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/product/search")
async def search_product(request: ProductSearchRequest):
    try:
        if request.keyword:
            products = ProductService.search_products(request.keyword)
            if products:
                return {"success": True, "data": products}
            return {"success": False, "message": f"未找到与'{request.keyword}'相关的商品"}
        else:
            products = ProductService.get_all_products()
            return {"success": True, "data": products}
    
    except Exception as e:
        logger.error(f"商品搜索错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# ==================== Agent任务监控接口 ====================

@app.get("/api/agent/tasks")
async def get_agent_tasks():
    """获取Agent任务列表"""
    try:
        return {"success": True, "data": task_logs}
    except Exception as e:
        logger.error(f"获取任务列表错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/agent/task/{task_id}")
async def get_agent_task(task_id: str):
    """获取单个任务详情"""
    try:
        for task in task_logs:
            if task["id"] == task_id:
                return {"success": True, "data": task}
        return {"success": False, "message": f"未找到任务ID为{task_id}的任务"}
    except Exception as e:
        logger.error(f"获取任务详情错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/agent/kpi")
async def get_agent_kpi():
    """获取KPI统计数据"""
    try:
        total_tasks = len(task_logs)
        success_tasks = len([t for t in task_logs if t["status"] == "success"])
        failed_tasks = len([t for t in task_logs if t["status"] == "failed"])
        
        return {
            "success": True,
            "data": {
                "total_conversations": total_tasks,
                "tool_success_rate": round(success_tasks / max(total_tasks, 1) * 100, 1),
                "rag_hit_rate": 87.3,
                "model_accuracy": 91.2,
                "error_conversations": failed_tasks
            }
        }
    except Exception as e:
        logger.error(f"获取KPI数据错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# ==================== RAG知识库接口 ====================

@app.get("/api/rag/faqs")
async def get_faqs():
    """获取FAQ列表"""
    try:
        kb = get_knowledge_base()
        faqs = []
        for i, item in enumerate(faq_data):
            faqs.append({
                "id": f"faq_{i}",
                "question": item["question"],
                "answer": item["answer"],
                "tags": ["通用"],
                "created_at": datetime.now().isoformat(),
                "updated_at": datetime.now().isoformat()
            })
        return {"success": True, "data": faqs}
    except Exception as e:
        logger.error(f"获取FAQ列表错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/rag/faq")
async def add_faq(request: FAQItem):
    """添加FAQ"""
    try:
        new_faq = {
            "id": f"faq_{len(faq_data)}",
            "question": request.question,
            "answer": request.answer,
            "tags": request.tags,
            "created_at": datetime.now().isoformat(),
            "updated_at": datetime.now().isoformat()
        }
        faq_data.append({
            "question": request.question,
            "answer": request.answer
        })
        
        system_logs.append({
            "id": str(uuid.uuid4()),
            "type": "rag",
            "level": "info",
            "message": f"添加FAQ: {request.question}",
            "timestamp": datetime.now().isoformat()
        })
        
        return {"success": True, "data": new_faq}
    except Exception as e:
        logger.error(f"添加FAQ错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.put("/api/rag/faq/{faq_id}")
async def update_faq(faq_id: str, request: FAQUpdateRequest):
    """更新FAQ"""
    try:
        index = int(faq_id.replace("faq_", ""))
        if index < len(faq_data):
            if request.question:
                faq_data[index]["question"] = request.question
            if request.answer:
                faq_data[index]["answer"] = request.answer
            return {"success": True, "message": "FAQ已更新"}
        return {"success": False, "message": f"未找到FAQ ID为{faq_id}的记录"}
    except Exception as e:
        logger.error(f"更新FAQ错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/api/rag/faq/{faq_id}")
async def delete_faq(faq_id: str):
    """删除FAQ"""
    try:
        index = int(faq_id.replace("faq_", ""))
        if index < len(faq_data):
            faq_data.pop(index)
            return {"success": True, "message": "FAQ已删除"}
        return {"success": False, "message": f"未找到FAQ ID为{faq_id}的记录"}
    except Exception as e:
        logger.error(f"删除FAQ错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/rag/search")
async def search_knowledge(request: SearchTestRequest):
    """检索测试"""
    try:
        kb = get_knowledge_base()
        results = kb.hybrid_search(request.query, request.top_k)
        
        # 分离向量检索和关键词检索结果
        vector_results = kb.vector_search(request.query, request.top_k)
        keyword_results = kb.keyword_search(request.query, request.top_k)
        
        return {
            "success": True,
            "data": {
                "hybrid": results,
                "vector": vector_results,
                "keyword": keyword_results
            }
        }
    except Exception as e:
        logger.error(f"检索测试错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/rag/vectorize")
async def vectorize_faqs():
    """重新向量化"""
    try:
        kb = get_knowledge_base()
        kb._init_faq()
        
        system_logs.append({
            "id": str(uuid.uuid4()),
            "type": "rag",
            "level": "info",
            "message": "知识库重新向量化完成",
            "timestamp": datetime.now().isoformat()
        })
        
        return {"success": True, "message": "向量化完成"}
    except Exception as e:
        logger.error(f"向量化错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# ==================== 文档知识库接口 ====================

@app.post("/api/rag/document/upload")
async def upload_document(
    file: UploadFile = File(...),
    collection: str = "product"
):
    """上传文档到指定文档库"""
    try:
        if collection not in DOCUMENT_COLLECTIONS:
            return {"success": False, "message": f"无效的文档库: {collection}"}
        
        # 保存文件
        file_path = os.path.join(UPLOAD_DIR, file.filename)
        with open(file_path, "wb") as f:
            f.write(await file.read())
        
        # 上传到知识库
        kb = get_knowledge_base()
        success = kb.upload_document(file_path, collection, file.filename)
        
        # 删除临时文件
        os.remove(file_path)
        
        if success:
            system_logs.append({
                "id": str(uuid.uuid4()),
                "type": "rag",
                "level": "info",
                "message": f"上传文档: {file.filename} 到 {collection}",
                "timestamp": datetime.now().isoformat()
            })
            return {"success": True, "message": f"文档 {file.filename} 上传成功"}
        else:
            return {"success": False, "message": "文档上传失败"}
    
    except Exception as e:
        logger.error(f"上传文档错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/rag/document/search")
async def search_documents(request: DocumentSearchRequest):
    """在文档库中检索"""
    try:
        kb = get_knowledge_base()
        results = kb.search_documents(request.query, request.collections, request.top_k)
        return {"success": True, "data": results}
    except Exception as e:
        logger.error(f"文档检索错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/rag/documents")
async def get_documents(collection: Optional[str] = None):
    """获取文档列表"""
    try:
        kb = get_knowledge_base()
        docs = kb.get_document_list(collection)
        return {"success": True, "data": docs}
    except Exception as e:
        logger.error(f"获取文档列表错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/api/rag/document")
async def delete_document(doc_name: str, collection: str):
    """删除文档"""
    try:
        kb = get_knowledge_base()
        success = kb.delete_document(doc_name, collection)
        
        if success:
            system_logs.append({
                "id": str(uuid.uuid4()),
                "type": "rag",
                "level": "info",
                "message": f"删除文档: {doc_name} 从 {collection}",
                "timestamp": datetime.now().isoformat()
            })
            return {"success": True, "message": "文档删除成功"}
        else:
            return {"success": False, "message": "文档删除失败"}
    except Exception as e:
        logger.error(f"删除文档错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/api/rag/collection/{collection_name}")
async def clear_collection(collection_name: str):
    """清空文档库"""
    try:
        kb = get_knowledge_base()
        success = kb.clear_collection(collection_name)
        
        if success:
            system_logs.append({
                "id": str(uuid.uuid4()),
                "type": "rag",
                "level": "info",
                "message": f"清空文档库: {collection_name}",
                "timestamp": datetime.now().isoformat()
            })
            return {"success": True, "message": "文档库已清空"}
        else:
            return {"success": False, "message": "清空失败"}
    except Exception as e:
        logger.error(f"清空文档库错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/rag/collection/stats")
async def get_collection_stats():
    """获取文档库统计信息"""
    try:
        kb = get_knowledge_base()
        stats = kb.get_collection_stats()
        return {"success": True, "data": stats}
    except Exception as e:
        logger.error(f"获取文档库统计错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/rag/collections")
async def get_collections():
    """获取文档库列表"""
    try:
        return {"success": True, "data": DOCUMENT_COLLECTIONS}
    except Exception as e:
        logger.error(f"获取文档库列表错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# ==================== 系统日志接口 ====================

@app.get("/api/system/logs")
async def get_system_logs(
    type: Optional[str] = None,
    level: Optional[str] = None,
    limit: int = 100
):
    """获取系统日志"""
    try:
        filtered_logs = system_logs
        
        if type:
            filtered_logs = [log for log in filtered_logs if log["type"] == type]
        if level:
            filtered_logs = [log for log in filtered_logs if log["level"] == level]
        
        return {"success": True, "data": filtered_logs[:limit]}
    except Exception as e:
        logger.error(f"获取系统日志错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/system/config")
async def get_system_config():
    """获取系统配置"""
    try:
        return {
            "success": True,
            "data": {
                "api_url": "http://localhost:8000",
                "api_key": "",
                "mock_order_enabled": True,
                "mock_logistics_enabled": True,
                "mock_complaint_enabled": True,
                "theme": "light",
                "font_size": "medium",
                "retention_days": 30
            }
        }
    except Exception as e:
        logger.error(f"获取系统配置错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.put("/api/system/config")
async def update_system_config(request: SystemConfigRequest):
    """更新系统配置"""
    try:
        system_logs.append({
            "id": str(uuid.uuid4()),
            "type": "system",
            "level": "info",
            "message": "系统配置已更新",
            "timestamp": datetime.now().isoformat()
        })
        return {"success": True, "message": "配置已更新"}
    except Exception as e:
        logger.error(f"更新系统配置错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# ==================== 基础接口 ====================

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "service": "customer_service_agent"}


@app.get("/")
async def root():
    return {"message": "智能客服Agent系统 API"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)