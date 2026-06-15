import requests

api_key = 'sk-afd09115b60c4243b5a5cbe59c8d2900'
url = 'https://api.deepseek.com/v1/chat/completions'

headers = {
    'Content-Type': 'application/json',
    'Authorization': f'Bearer {api_key}'
}

data = {
    'model': 'deepseek-v4-flash',
    'messages': [{'role': 'user', 'content': '你好，简单介绍一下自己'}],
    'temperature': 0.1
}

try:
    print("Connecting to DeepSeek API...")
    response = requests.post(url, headers=headers, json=data, timeout=30)
    print(f"Status Code: {response.status_code}")
    
    if response.status_code == 200:
        result = response.json()
        print("API connected successfully!")
        print(f"Response: {result['choices'][0]['message']['content']}")
    else:
        print(f"Request failed: {response.text}")
        
except Exception as e:
    print(f"Connection error: {e}")