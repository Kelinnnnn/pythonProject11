import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.path.insert(0, './')

print("测试LLM服务...")

from services.llm_service import llm_service

try:
    print("测试embedding...")
    test_text = "如何查询订单"
    embedding = llm_service.get_embedding(test_text)
    if embedding:
        print(f"Embedding获取成功，长度: {len(embedding)}")
    else:
        print("Embedding获取失败")
except Exception as e:
    print(f"Embedding测试失败: {e}")
    import traceback
    traceback.print_exc()

try:
    print("\n测试对话...")
    messages = [{"role": "user", "content": "你好，请介绍一下你自己"}]
    response = llm_service.chat(messages)
    print(f"对话测试成功: {response}")
except Exception as e:
    print(f"对话测试失败: {e}")
    import traceback
    traceback.print_exc()