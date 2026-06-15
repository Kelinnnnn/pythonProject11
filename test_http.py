import requests
import json
import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

BASE_URL = "http://localhost:8000"

def test_api():
    print("测试健康检查...")
    response = requests.get(f"{BASE_URL}/api/health")
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}\n")
    
    print("测试聊天接口...")
    data = {
        "user_query": "查询订单ORD001",
        "user_id": "U1001"
    }
    response = requests.post(f"{BASE_URL}/api/chat", json=data)
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}\n")
    
    print("测试订单查询...")
    data = {"order_id": "ORD001"}
    response = requests.post(f"{BASE_URL}/api/order/query", json=data)
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}\n")
    
    print("测试物流查询...")
    data = {"order_id": "ORD001"}
    response = requests.post(f"{BASE_URL}/api/logistics/query", json=data)
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}\n")
    
    print("测试商品搜索...")
    data = {"keyword": "耳机"}
    response = requests.post(f"{BASE_URL}/api/product/search", json=data)
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}\n")
    
    print("测试FAQ问答...")
    data = {"user_query": "如何查询订单状态"}
    response = requests.post(f"{BASE_URL}/api/chat", json=data)
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}\n")

if __name__ == "__main__":
    try:
        test_api()
        print("所有API测试完成！")
    except Exception as e:
        print(f"测试失败: {e}")
