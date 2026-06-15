import requests

api_key = "sk-afd09115b60c4243b5a5cbe59c8d2900"
base_url = "https://api.deepseek.com"

# 测试不同的embedding模型名称
models = [
    "text-embedding-3",
    "text-embedding-3-small",
    "text-embedding-ada-002",
    "deepseek-embedder"
]

for model in models:
    print(f"\n测试模型: {model}")
    try:
        response = requests.post(
            f"{base_url}/embeddings",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json"
            },
            json={
                "model": model,
                "input": "测试文本"
            },
            timeout=30
        )
        print(f"状态码: {response.status_code}")
        if response.status_code == 200:
            print(f"成功! 响应: {response.text[:100]}")
        else:
            print(f"错误: {response.text[:100]}")
    except Exception as e:
        print(f"请求失败: {e}")
