import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.path.insert(0, './')

from services.llm_service import llm_service

print("测试LLM服务...")

try:
    print("测试embedding...")
    test_text = "如何查询订单"
    embedding = llm_service.get_embedding(test_text)
    if embedding:
        print(f"Embedding获取成功，长度: {len(embedding)}")
    else:
        print("Embedding获取失败，请检查API密钥是否正确配置")
except Exception as e:
    print(f"Embedding测试失败: {e}")

try:
    print("\n测试对话...")
    messages = [{"role": "user", "content": "你好，请介绍一下你自己"}]
    response = llm_service.chat(messages)
    print(f"对话测试成功: {response[:100]}...")
except Exception as e:
    print(f"对话测试失败: {e}")

print("\n测试Mock服务...")
from services.mock_services import OrderService, LogisticsService, ComplaintService, ProductService

try:
    order = OrderService.get_order_by_id("ORD001")
    print(f"订单查询成功")
except Exception as e:
    print(f"订单查询失败: {e}")

print("\n测试RAG知识库...")
from rag.knowledge_base import KnowledgeBase

try:
    kb = KnowledgeBase()
    print("知识库初始化成功")
    results = kb.hybrid_search("如何查询订单")
    print(f"RAG搜索成功: 找到{len(results)}条相关结果")
    for result in results:
        print(f"  - {result['question']}")
except Exception as e:
    print(f"知识库初始化失败: {e}")
    import traceback
    traceback.print_exc()

print("\n测试Agent...")
from agent.customer_service_agent import CustomerServiceAgent

try:
    agent = CustomerServiceAgent()
    print("Agent初始化成功")
    response = agent.chat("查询订单ORD001", "U1001")
    print(f"Agent响应:")
    print(response)
except Exception as e:
    print(f"Agent初始化或调用失败: {e}")
    import traceback
    traceback.print_exc()