import requests

api_key = "sk-afd09115b60c4243b5a5cbe59c8d2900"
base_url = "https://api.deepseek.com"

# 测试chat接口
print("测试Chat接口...")
try:
    response = requests.post(
        f"{base_url}/chat/completions",
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        },
        json={
            "model": "deepseek-chat",
            "messages": [{"role": "user", "content": "你好"}],
            "temperature": 0.7
        },
        timeout=30
    )
    print(f"Chat状态码: {response.status_code}")
    print(f"Chat响应: {response.text[:200]}")
except Exception as e:
    print(f"Chat测试失败: {e}")

# 测试embedding接口
print("\n测试Embedding接口...")
try:
    response = requests.post(
        f"{base_url}/embeddings",
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        },
        json={
            "model": "text-embedding-3",
            "input": "测试文本"
        },
        timeout=30
    )
    print(f"Embedding状态码: {response.status_code}")
    print(f"Embedding响应: {response.text[:200]}")
except Exception as e:
    print(f"Embedding测试失败: {e}")
