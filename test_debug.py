import sys
sys.path.insert(0, './')

from services.mock_services import OrderService, LogisticsService, ComplaintService, ProductService

print("测试Mock服务...")

try:
    order = OrderService.get_order_by_id("ORD001")
    print(f"订单查询成功: {order}")
except Exception as e:
    print(f"订单查询失败: {e}")

try:
    tracking = LogisticsService.get_tracking_by_order("ORD001")
    print(f"物流查询成功: {tracking}")
except Exception as e:
    print(f"物流查询失败: {e}")

try:
    complaint = ComplaintService.get_complaints_by_user("U1001")
    print(f"投诉查询成功: {complaint}")
except Exception as e:
    print(f"投诉查询失败: {e}")

try:
    products = ProductService.search_products("耳机")
    print(f"商品搜索成功: {products}")
except Exception as e:
    print(f"商品搜索失败: {e}")

print("\n测试工具层...")
from tools.service_tools import get_all_tools, get_order_by_id

tools = get_all_tools()
print(f"工具数量: {len(tools)}")

try:
    result = get_order_by_id("ORD001")
    print(f"工具调用成功: {result}")
except Exception as e:
    print(f"工具调用失败: {e}")

print("\n测试RAG知识库...")
try:
    from rag.knowledge_base import KnowledgeBase
    kb = KnowledgeBase()
    print("知识库初始化成功")
    results = kb.hybrid_search("如何查询订单")
    print(f"RAG搜索成功: {results}")
except Exception as e:
    print(f"知识库初始化失败: {e}")
    import traceback
    traceback.print_exc()

print("\n测试Agent...")
try:
    from agent.customer_service_agent import CustomerServiceAgent
    agent = CustomerServiceAgent()
    print("Agent初始化成功")
    response = agent.chat("查询订单ORD001", "U1001")
    print(f"Agent响应: {response}")
except Exception as e:
    print(f"Agent初始化或调用失败: {e}")
    import traceback
    traceback.print_exc()