from typing import List, Dict
from langchain_openai import ChatOpenAI
from config import settings
from loguru import logger


class LLMService:
    def __init__(self):
        self.api_key = settings.api_key
        self.model_name = settings.model_name
        self.base_url = settings.base_url
        
        self.llm = ChatOpenAI(
            model=self.model_name,
            api_key=self.api_key,
            base_url=self.base_url,
            temperature=0.7
        )
    
    def get_embedding(self, text: str) -> List[float]:
        """获取文本的embedding向量（使用简单的字符编码作为fallback）"""
        try:
            from langchain_openai import OpenAIEmbeddings
            
            embeddings = OpenAIEmbeddings(
                model="text-embedding-3-small",
                api_key=self.api_key,
                base_url=self.base_url
            )
            embedding = embeddings.embed_query(text)
            logger.info(f"Embedding获取成功，长度: {len(embedding)}")
            return embedding
        except Exception as e:
            logger.error(f"获取embedding失败，使用fallback: {e}")
            return self._simple_embedding(text)
    
    def _simple_embedding(self, text: str) -> List[float]:
        """简单的字符编码fallback"""
        import hashlib
        hash_val = int(hashlib.md5(text.encode('utf-8')).hexdigest(), 16)
        embedding = []
        for i in range(384):
            embedding.append((hash_val >> (i * 8)) % 256 / 255.0)
        return embedding
    
    def get_embeddings(self, texts: List[str]) -> List[List[float]]:
        """批量获取文本的embedding向量"""
        try:
            from langchain_openai import OpenAIEmbeddings
            
            embeddings = OpenAIEmbeddings(
                model="text-embedding-3-small",
                api_key=self.api_key,
                base_url=self.base_url
            )
            result = embeddings.embed_documents(texts)
            logger.info(f"批量Embedding获取成功，数量: {len(result)}")
            return result
        except Exception as e:
            logger.error(f"批量获取embedding失败，使用fallback: {e}")
            return [self._simple_embedding(text) for text in texts]
    
    def chat(self, messages: List[Dict[str, str]], system_prompt: str = None) -> str:
        """使用API进行对话"""
        try:
            from langchain_core.messages import HumanMessage, SystemMessage
            
            full_messages = []
            if system_prompt:
                full_messages.append(SystemMessage(content=system_prompt))
            full_messages.extend([HumanMessage(content=m["content"]) for m in messages])
            
            response = self.llm.invoke(full_messages)
            return response.content
        except Exception as e:
            logger.error(f"对话失败: {e}")
            return f"抱歉，发生了错误: {str(e)}"


llm_service = LLMService()