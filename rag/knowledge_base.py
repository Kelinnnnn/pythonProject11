import os
import chromadb
from typing import List, Dict, Optional
from loguru import logger
from config import settings
from services.llm_service import llm_service

faq_data = [
    {"question": "如何查询订单状态？", "answer": "您可以通过订单ID查询订单状态，或者提供您的用户ID查询所有订单。订单状态包括待处理(pending)、已发货(shipped)、已送达(delivered)。"},
    {"question": "如何查询物流信息？", "answer": "您可以提供物流单号查询物流跟踪信息，或者提供订单ID，我会帮您查询对应的物流信息。"},
    {"question": "如何发起投诉？", "answer": "如果您对商品或服务有任何不满，可以发起投诉。请提供您的用户ID、订单ID、投诉类型和详细描述。"},
    {"question": "退货政策是什么？", "answer": "我们支持7天无理由退货。商品需保持完好无损，配件齐全。请在收到商品后7天内申请退货。"},
    {"question": "发货时间是多久？", "answer": "一般情况下，订单会在下单后24小时内发货。节假日可能会有延迟。"},
    {"question": "支持哪些支付方式？", "answer": "我们支持支付宝、微信支付、银行卡支付等多种支付方式。"},
    {"question": "如何联系客服？", "answer": "您可以通过在线客服、电话客服或邮件客服联系我们。工作时间：9:00-21:00。"},
    {"question": "商品保修多久？", "answer": "我们的商品提供一年保修服务。在保修期内，非人为损坏的商品可以免费维修或更换。"},
    {"question": "可以修改订单吗？", "answer": "订单在发货前可以修改收货地址和商品数量。请尽快联系客服处理。"},
    {"question": "如何申请退款？", "answer": "订单完成后，您可以在订单详情页申请退款。退款会在3-5个工作日内原路返回。"},
    {"question": "是否支持货到付款？", "answer": "目前我们暂时不支持货到付款服务，敬请谅解。"},
    {"question": "配送范围是哪些？", "answer": "我们支持全国范围内的配送服务，部分偏远地区可能需要额外的配送时间。"}
]

# 文档库类型
DOCUMENT_COLLECTIONS = {
    "pre_sale": "售前文档库",
    "after_sale": "售后文档库",
    "product": "商品手册库",
    "activity": "活动细则库",
    "order": "商单文档库"
}


class DocumentProcessor:
    @staticmethod
    def read_file(file_path: str) -> str:
        """读取文件内容"""
        ext = os.path.splitext(file_path)[1].lower()
        
        try:
            if ext == '.txt':
                with open(file_path, 'r', encoding='utf-8') as f:
                    return f.read()
            elif ext == '.pdf':
                try:
                    from PyPDF2 import PdfReader
                    reader = PdfReader(file_path)
                    text = ''
                    for page in reader.pages:
                        text += page.extract_text() + '\n'
                    return text
                except ImportError:
                    logger.error("PyPDF2未安装，无法读取PDF")
                    return ''
            elif ext in ['.doc', '.docx']:
                try:
                    from docx import Document
                    doc = Document(file_path)
                    return '\n'.join([para.text for para in doc.paragraphs])
                except ImportError:
                    logger.error("python-docx未安装，无法读取Word文档")
                    return ''
            elif ext in ['.xlsx', '.xls']:
                try:
                    from openpyxl import load_workbook
                    wb = load_workbook(file_path, read_only=True)
                    text = ''
                    for sheet in wb.sheetnames:
                        ws = wb[sheet]
                        text += f'=== 工作表: {sheet} ===\n'
                        for row in ws.iter_rows(values_only=True):
                            row_text = '\t'.join([str(cell) if cell else '' for cell in row])
                            if row_text.strip():
                                text += row_text + '\n'
                    return text
                except ImportError:
                    logger.error("openpyxl未安装，无法读取Excel文档")
                    return ''
            else:
                logger.warning(f"不支持的文件格式: {ext}")
                return ''
        except Exception as e:
            logger.error(f"读取文件失败: {e}")
            return ''

    @staticmethod
    def split_text(text: str, chunk_size: int = 500, chunk_overlap: int = 50) -> List[str]:
        """将文本分割成小块"""
        chunks = []
        text = text.replace('\n', ' ').replace('\r', '')
        
        start = 0
        while start < len(text):
            end = start + chunk_size
            if end < len(text):
                end = text.rfind(' ', start, end)
                if end == -1 or end <= start:
                    end = start + chunk_size
            chunks.append(text[start:end].strip())
            start = end - chunk_overlap
            if start >= len(text):
                break
        
        return chunks


class KnowledgeBase:
    def __init__(self):
        self.client = chromadb.PersistentClient(path=settings.chroma_db_path)
        
        # FAQ集合
        self.faq_collection = self.client.get_or_create_collection("faq_collection")
        
        # 文档集合（支持多库隔离）
        self.document_collections = {}
        for col_name in DOCUMENT_COLLECTIONS.keys():
            self.document_collections[col_name] = self.client.get_or_create_collection(f"document_{col_name}")
        
        # 文档元数据存储
        self.documents_metadata = {}
        
        self._init_faq()

    def _init_faq(self):
        if self.faq_collection.count() == 0:
            logger.info("初始化FAQ知识库...")
            documents = [item["answer"] for item in faq_data]
            metadatas = [{"question": item["question"]} for item in faq_data]
            ids = [f"faq_{i}" for i in range(len(faq_data))]
            
            embeddings = llm_service.get_embeddings(documents)
            if not embeddings:
                logger.error("无法获取embeddings，使用关键词搜索模式")
                return
            
            self.faq_collection.add(
                documents=documents,
                metadatas=metadatas,
                ids=ids,
                embeddings=embeddings
            )
            logger.info(f"FAQ知识库初始化完成，共{len(faq_data)}条记录")

    # ==================== FAQ相关方法 ====================
    
    def vector_search(self, query: str, top_k: int = 3) -> List[Dict]:
        query_embedding = llm_service.get_embedding(query)
        if not query_embedding:
            return self.keyword_search(query, top_k)
        
        results = self.faq_collection.query(
            query_embeddings=[query_embedding],
            n_results=top_k
        )
        
        return [
            {
                "question": results["metadatas"][0][i]["question"],
                "answer": results["documents"][0][i],
                "score": 1 - results["distances"][0][i]
            }
            for i in range(len(results["documents"][0]))
        ]

    def keyword_search(self, query: str, top_k: int = 3) -> List[Dict]:
        keywords = query.lower().split()
        matched = []
        
        for faq in faq_data:
            score = 0
            question = faq["question"].lower()
            answer = faq["answer"].lower()
            
            for keyword in keywords:
                if keyword in question:
                    score += 2
                if keyword in answer:
                    score += 1
            
            if score > 0:
                matched.append({
                    "question": faq["question"],
                    "answer": faq["answer"],
                    "score": score
                })
        
        matched.sort(key=lambda x: x["score"], reverse=True)
        return matched[:top_k]

    def hybrid_search(self, query: str, top_k: int = 3) -> List[Dict]:
        vector_results = self.vector_search(query, top_k * 2)
        keyword_results = self.keyword_search(query, top_k * 2)
        
        combined = {}
        for result in vector_results + keyword_results:
            key = result["question"]
            if key not in combined:
                combined[key] = result
            else:
                combined[key]["score"] = (combined[key]["score"] + result["score"]) / 2
        
        sorted_results = sorted(combined.values(), key=lambda x: x["score"], reverse=True)
        return sorted_results[:top_k]

    def get_faq_by_question(self, question: str) -> Optional[Dict]:
        for faq in faq_data:
            if faq["question"] == question:
                return faq
        return None

    # ==================== 文档知识库相关方法 ====================
    
    def upload_document(self, file_path: str, collection_name: str, doc_name: str) -> bool:
        """上传文档到指定文档库"""
        if collection_name not in DOCUMENT_COLLECTIONS:
            logger.error(f"无效的文档库: {collection_name}")
            return False
        
        try:
            # 读取文件内容
            text = DocumentProcessor.read_file(file_path)
            if not text:
                logger.error("无法读取文件内容")
                return False
            
            # 分割文本
            chunks = DocumentProcessor.split_text(text)
            if not chunks:
                logger.error("文本分割失败")
                return False
            
            # 获取embeddings
            embeddings = llm_service.get_embeddings(chunks)
            if not embeddings:
                logger.error("无法获取embeddings")
                return False
            
            # 生成ID
            base_id = f"doc_{collection_name}_{doc_name.replace('.', '_')}"
            ids = [f"{base_id}_{i}" for i in range(len(chunks))]
            
            # 元数据
            metadatas = [{
                "doc_name": doc_name,
                "collection": collection_name,
                "chunk_index": i,
                "total_chunks": len(chunks)
            } for i in range(len(chunks))]
            
            # 添加到集合
            collection = self.document_collections[collection_name]
            collection.add(
                documents=chunks,
                metadatas=metadatas,
                ids=ids,
                embeddings=embeddings
            )
            
            # 保存文档元数据
            self.documents_metadata[f"{collection_name}_{doc_name}"] = {
                "name": doc_name,
                "collection": collection_name,
                "chunks_count": len(chunks),
                "upload_time": os.path.getmtime(file_path)
            }
            
            logger.info(f"文档 {doc_name} 上传到 {collection_name} 成功，共 {len(chunks)} 个chunk")
            return True
            
        except Exception as e:
            logger.error(f"上传文档失败: {e}")
            return False

    def search_documents(self, query: str, collection_names: Optional[List[str]] = None, top_k: int = 5) -> List[Dict]:
        """在指定文档库中检索"""
        if collection_names is None:
            collection_names = list(DOCUMENT_COLLECTIONS.keys())
        
        query_embedding = llm_service.get_embedding(query)
        if not query_embedding:
            logger.error("无法获取query embedding")
            return []
        
        all_results = []
        
        for col_name in collection_names:
            if col_name not in self.document_collections:
                continue
            
            collection = self.document_collections[col_name]
            results = collection.query(
                query_embeddings=[query_embedding],
                n_results=min(top_k, collection.count())
            )
            
            for i in range(len(results["documents"][0])):
                all_results.append({
                    "content": results["documents"][0][i],
                    "doc_name": results["metadatas"][0][i]["doc_name"],
                    "collection": col_name,
                    "collection_label": DOCUMENT_COLLECTIONS[col_name],
                    "score": 1 - results["distances"][0][i]
                })
        
        # 按分数排序
        all_results.sort(key=lambda x: x["score"], reverse=True)
        return all_results[:top_k]

    def get_document_list(self, collection_name: Optional[str] = None) -> List[Dict]:
        """获取文档列表"""
        docs = []
        for key, meta in self.documents_metadata.items():
            if collection_name and meta["collection"] != collection_name:
                continue
            docs.append({
                "name": meta["name"],
                "collection": meta["collection"],
                "collection_label": DOCUMENT_COLLECTIONS[meta["collection"]],
                "chunks_count": meta["chunks_count"],
                "upload_time": meta["upload_time"]
            })
        return docs

    def delete_document(self, doc_name: str, collection_name: str) -> bool:
        """删除指定文档"""
        try:
            collection = self.document_collections[collection_name]
            base_id = f"doc_{collection_name}_{doc_name.replace('.', '_')}"
            
            # 获取所有相关chunk的ID
            all_ids = [id for id in collection.get()["ids"] if id.startswith(base_id)]
            
            if all_ids:
                collection.delete(ids=all_ids)
                del self.documents_metadata[f"{collection_name}_{doc_name}"]
                logger.info(f"文档 {doc_name} 已删除")
                return True
            else:
                logger.warning(f"未找到文档 {doc_name}")
                return False
                
        except Exception as e:
            logger.error(f"删除文档失败: {e}")
            return False

    def clear_collection(self, collection_name: str) -> bool:
        """清空指定文档库"""
        try:
            if collection_name not in self.document_collections:
                return False
            
            collection = self.document_collections[collection_name]
            collection.delete(collection.get()["ids"])
            
            # 删除相关元数据
            keys_to_delete = [k for k in self.documents_metadata.keys() if k.startswith(f"{collection_name}_")]
            for key in keys_to_delete:
                del self.documents_metadata[key]
            
            logger.info(f"文档库 {collection_name} 已清空")
            return True
        except Exception as e:
            logger.error(f"清空文档库失败: {e}")
            return False

    def get_collection_stats(self) -> Dict:
        """获取各文档库统计信息"""
        stats = {}
        for col_name, col_label in DOCUMENT_COLLECTIONS.items():
            collection = self.document_collections[col_name]
            doc_count = len([d for d in self.documents_metadata.values() if d["collection"] == col_name])
            stats[col_name] = {
                "label": col_label,
                "document_count": doc_count,
                "chunk_count": collection.count()
            }
        return stats