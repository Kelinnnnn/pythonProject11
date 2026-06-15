import requests
import json

print("=== Testing Customer Service Agent ===")

# Test 1: Chat with AI
print("\n1. Testing chat with DeepSeek AI...")
data = {'user_query': '你好，请问有什么可以帮助你的？', 'user_id': 'user001'}
response = requests.post('http://127.0.0.1:8000/api/chat', json=data)
print(f"Status: {response.status_code}")
result = response.json()
print(f"Response: {result.get('response', 'No response')[:50]}...")

# Test 2: Query order
print("\n2. Testing order query...")
data = {'user_query': '查询订单ORD001', 'user_id': 'user001'}
response = requests.post('http://127.0.0.1:8000/api/chat', json=data)
print(f"Status: {response.status_code}")
result = response.json()
print(f"Response: {result.get('response', 'No response')[:100]}...")

# Test 3: RAG FAQ search
print("\n3. Testing RAG FAQ search...")
response = requests.post('http://127.0.0.1:8000/api/rag/search', json={'query': '如何申请退款', 'top_k': 3})
print(f"Status: {response.status_code}")
result = response.json()
if result.get('success'):
    print(f"Found {len(result['data']['hybrid'])} FAQ results")

# Test 4: Document collections
print("\n4. Testing document collections...")
response = requests.get('http://127.0.0.1:8000/api/rag/collections')
print(f"Status: {response.status_code}")
result = response.json()
if result.get('success'):
    print(f"Collections: {list(result['data'].keys())}")

print("\n=== All tests completed! ===")