import requests
import json

# 测试前后端连通
print("测试前后端API连通性...")

# 1. 测试健康检查
try:
    res = requests.get("http://127.0.0.1:8000/api/health")
    print(f"健康检查: {res.json()}")
except Exception as e:
    print(f"健康检查失败: {e}")

# 2. 测试对话接口
try:
    res = requests.post(
        "http://127.0.0.1:8000/api/chat",
        json={"user_query": "查询订单ORD001"}
    )
    print(f"对话接口: {res.json()}")
except Exception as e:
    print(f"对话接口失败: {e}")

# 3. 测试订单查询
try:
    res = requests.post(
        "http://127.0.0.1:8000/api/order/query",
        json={"order_id": "ORD001"}
    )
    print(f"订单查询: {res.json()}")
except Exception as e:
    print(f"订单查询失败: {e}")

# 4. 测试物流查询
try:
    res = requests.post(
        "http://127.0.0.1:8000/api/logistics/query",
        json={"tracking_number": "SF1234567890"}
    )
    print(f"物流查询: {res.json()}")
except Exception as e:
    print(f"物流查询失败: {e}")

print("\n前后端API测试完成!")