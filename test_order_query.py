import requests
import json
import sys

# 设置标准输出编码
sys.stdout.reconfigure(encoding='utf-8')

# 测试聊天接口
print("=== 测试聊天接口 ===")
r = requests.post('http://127.0.0.1:8000/api/chat', json={'user_query': '查询订单ORD001', 'user_id': 'U0001'})
print(f"状态码: {r.status_code}")
data = r.json()
print(f"响应: {json.dumps(data, ensure_ascii=False)}")

# 测试订单接口
print("\n=== 测试订单接口 ===")
r = requests.post('http://127.0.0.1:8000/api/order/query', json={'order_id': 'ORD001'})
print(f"状态码: {r.status_code}")
data = r.json()
print(f"响应: {json.dumps(data, ensure_ascii=False)}")

# 测试FAQ检索
print("\n=== 测试RAG检索 ===")
r = requests.post('http://127.0.0.1:8000/api/rag/search', json={'query': '如何退款', 'top_k': 3})
print(f"状态码: {r.status_code}")
data = r.json()
print(f"响应: {json.dumps(data, ensure_ascii=False)}")