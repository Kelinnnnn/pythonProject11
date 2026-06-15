from typing import List, Dict, Optional
from tools.service_tools import get_all_tools
from rag.knowledge_base import KnowledgeBase
from services.llm_service import llm_service
from loguru import logger
import json
import re
from datetime import datetime


class CustomerServiceAgent:
    def __init__(self):
        self.tools = get_all_tools()
        self.knowledge_base = KnowledgeBase()
        self.conversation_history = []
        self.tool_call_logs = []
        
        self.system_prompt = """你是一个智能客服助手，负责处理电商客服相关的问题。

你的任务是：
1. 理解用户的问题意图
2. 根据意图选择合适的工具进行调用
3. 收集必要的信息后调用工具获取数据
4. 根据工具返回的结果，用自然、友好的语言总结回答用户

你可以使用以下工具：
- get_order_by_id: 根据订单ID查询订单信息
- get_orders_by_user: 根据用户ID查询用户所有订单
- get_tracking_info: 根据物流单号查询物流信息
- get_tracking_by_order: 根据订单ID查询物流信息
- get_complaint: 根据投诉ID查询投诉信息
- get_complaints_by_user: 根据用户ID查询用户所有投诉
- search_products: 根据关键词搜索商品
- get_all_products: 获取所有商品列表

处理流程：
1. 如果用户的问题是常见问题（FAQ），可以直接从知识库中获取答案
2. 如果用户的问题需要查询具体数据，使用工具调用获取信息
3. 如果需要的信息不完整，向用户询问缺失的信息
4. 如果无法回答，礼貌地告知用户并建议联系人工客服

注意：
- 回答要友好、专业
- 使用中文回复
- 保持回答简洁明了"""

    def _detect_intent(self, query: str) -> str:
        keywords = query.lower()
        
        if any(word in keywords for word in ["订单", "order", "ORD"]):
            return "order_query"
        elif any(word in keywords for word in ["物流", "快递", "tracking", "运单", "单号"]):
            return "logistics_query"
        elif any(word in keywords for word in ["投诉", "complaint", "问题", "反馈"]):
            return "complaint_query"
        elif any(word in keywords for word in ["商品", "product", "买", "卖", "价格"]):
            return "product_query"
        else:
            return "general_faq"

    def _extract_entities(self, query: str) -> Dict:
        entities = {}
        
        order_id_pattern = r'(ORD\d{3})'
        match = re.search(order_id_pattern, query)
        if match:
            entities["order_id"] = match.group(1)
        
        user_id_pattern = r'(U\d{4})'
        match = re.search(user_id_pattern, query)
        if match:
            entities["user_id"] = match.group(1)
        
        tracking_pattern = r'([A-Za-z]{2}\d{10})'
        match = re.search(tracking_pattern, query)
        if match:
            entities["tracking_number"] = match.group(1)
        
        complaint_pattern = r'(CMP\d{3})'
        match = re.search(complaint_pattern, query)
        if match:
            entities["complaint_id"] = match.group(1)
        
        return entities

    def _check_faq(self, query: str) -> Optional[str]:
        results = self.knowledge_base.hybrid_search(query, top_k=1)
        if results and results[0]["score"] > 0.3:
            return results[0]["answer"]
        return None

    def _log_tool_call(self, tool_name: str, params: Dict, result: str, success: bool):
        log_entry = {
            "timestamp": datetime.now().isoformat(),
            "tool_name": tool_name,
            "params": params,
            "result": result,
            "success": success
        }
        self.tool_call_logs.append(log_entry)
        logger.info(f"Tool call logged: {tool_name}")

    def _format_order_response(self, order_data: str) -> str:
        try:
            order = json.loads(order_data.replace("'", "\""))
        except:
            return order_data
        
        if isinstance(order, list):
            response = "您的订单列表：\n"
            for o in order:
                status_map = {"pending": "待处理", "shipped": "已发货", "delivered": "已送达"}
                status = status_map.get(o.get("status"), o.get("status"))
                response += f"\n订单号：{o.get('order_id')}\n状态：{status}\n金额：¥{o.get('total_amount')}\n"
            return response.strip()
        
        status_map = {
            "pending": "待处理",
            "shipped": "已发货",
            "delivered": "已送达"
        }
        
        status = status_map.get(order.get("status"), order.get("status"))
        items = "\n".join([f"- {item['product_name']} x{item['quantity']} (¥{item['price']})" for item in order.get("items", [])])
        
        response = f"""订单信息：
订单号：{order.get('order_id')}
状态：{status}
总金额：¥{order.get('total_amount')}
商品列表：
{items}
创建时间：{order.get('create_time')}"""
        
        if order.get('ship_time'):
            response += f"\n发货时间：{order.get('ship_time')}"
        if order.get('deliver_time'):
            response += f"\n送达时间：{order.get('deliver_time')}"
        
        return response.strip()

    def _format_tracking_response(self, tracking_data: str) -> str:
        try:
            tracking = json.loads(tracking_data.replace("'", "\""))
        except:
            return tracking_data
        
        status_map = {
            "in_transit": "运输中",
            "delivered": "已签收",
            "pending": "待揽收"
        }
        
        status = status_map.get(tracking.get("status"), tracking.get("status"))
        updates = "\n".join([f"{update['time']} - {update['status']} ({update['location']})" for update in tracking.get("updates", [])])
        
        response = f"""物流信息：
运单号：{tracking.get('tracking_number')}
快递公司：{tracking.get('carrier')}
当前状态：{status}
当前位置：{tracking.get('location')}
物流轨迹：
{updates}"""
        
        return response.strip()

    def _format_complaint_response(self, complaint_data: str) -> str:
        try:
            complaint = json.loads(complaint_data.replace("'", "\""))
        except:
            return complaint_data
        
        if isinstance(complaint, list):
            response = "您的投诉记录：\n"
            type_map = {"delivery_delay": "物流延迟", "product_quality": "商品质量", "service": "服务问题"}
            status_map = {"processing": "处理中", "resolved": "已解决", "pending": "待处理"}
            
            for c in complaint:
                complaint_type = type_map.get(c.get("type"), c.get("type"))
                status = status_map.get(c.get("status"), c.get("status"))
                response += f"\n投诉编号：{c.get('complaint_id')}\n类型：{complaint_type}\n状态：{status}\n描述：{c.get('description')}\n"
            return response.strip()
        
        type_map = {
            "delivery_delay": "物流延迟",
            "product_quality": "商品质量",
            "service": "服务问题"
        }
        
        status_map = {
            "processing": "处理中",
            "resolved": "已解决",
            "pending": "待处理"
        }
        
        complaint_type = type_map.get(complaint.get("type"), complaint.get("type"))
        status = status_map.get(complaint.get("status"), complaint.get("status"))
        
        response = f"""投诉信息：
投诉编号：{complaint.get('complaint_id')}
关联订单：{complaint.get('order_id')}
投诉类型：{complaint_type}
状态：{status}
描述：{complaint.get('description')}
创建时间：{complaint.get('create_time')}
处理专员：{complaint.get('handler')}"""
        
        if complaint.get('resolution'):
            response += f"\n处理结果：{complaint.get('resolution')}"
        if complaint.get('resolve_time'):
            response += f"\n解决时间：{complaint.get('resolve_time')}"
        
        return response.strip()

    def _format_product_response(self, product_data: str) -> str:
        try:
            products = json.loads(product_data.replace("'", "\""))
        except:
            return product_data
        
        if isinstance(products, dict):
            products = [products]
        
        response = "商品搜索结果："
        for product in products:
            response += f"\n\n- {product.get('name')}\n  价格：¥{product.get('price')}\n  库存：{product.get('stock')}件\n  描述：{product.get('description')}"
        
        return response.strip()

    def _call_tool(self, tool_name: str, **kwargs) -> str:
        for tool in self.tools:
            if tool.name == tool_name:
                try:
                    result = tool.run(**kwargs)
                    self._log_tool_call(tool_name, kwargs, result, True)
                    return result
                except Exception as e:
                    self._log_tool_call(tool_name, kwargs, str(e), False)
                    return f"调用工具失败: {str(e)}"
        return f"未找到工具: {tool_name}"

    def chat(self, user_query: str, user_id: str = None) -> str:
        logger.info(f"用户提问: {user_query}")
        
        self.conversation_history.append({"role": "user", "content": user_query})
        
        faq_answer = self._check_faq(user_query)
        if faq_answer:
            logger.info("从知识库获取答案")
            self.conversation_history.append({"role": "assistant", "content": faq_answer})
            return faq_answer
        
        intent = self._detect_intent(user_query)
        logger.info(f"识别意图: {intent}")
        
        entities = self._extract_entities(user_query)
        if user_id:
            entities["user_id"] = user_id
        
        logger.info(f"提取实体: {entities}")
        
        try:
            if intent == "order_query":
                if "order_id" in entities:
                    result = self._call_tool("get_order_by_id", order_id=entities["order_id"])
                    return self._format_order_response(result)
                elif "user_id" in entities:
                    result = self._call_tool("get_orders_by_user", user_id=entities["user_id"])
                    return self._format_order_response(result)
                else:
                    response = llm_service.chat(
                        [{"role": "user", "content": user_query}],
                        system_prompt=self.system_prompt
                    )
                    self.conversation_history.append({"role": "assistant", "content": response})
                    return response
            
            elif intent == "logistics_query":
                if "tracking_number" in entities:
                    result = self._call_tool("get_tracking_info", tracking_number=entities["tracking_number"])
                    return self._format_tracking_response(result)
                elif "order_id" in entities:
                    result = self._call_tool("get_tracking_by_order", order_id=entities["order_id"])
                    return self._format_tracking_response(result)
                else:
                    response = llm_service.chat(
                        [{"role": "user", "content": user_query}],
                        system_prompt=self.system_prompt
                    )
                    self.conversation_history.append({"role": "assistant", "content": response})
                    return response
            
            elif intent == "complaint_query":
                if "complaint_id" in entities:
                    result = self._call_tool("get_complaint", complaint_id=entities["complaint_id"])
                    return self._format_complaint_response(result)
                elif "user_id" in entities:
                    result = self._call_tool("get_complaints_by_user", user_id=entities["user_id"])
                    return self._format_complaint_response(result)
                else:
                    response = llm_service.chat(
                        [{"role": "user", "content": user_query}],
                        system_prompt=self.system_prompt
                    )
                    self.conversation_history.append({"role": "assistant", "content": response})
                    return response
            
            elif intent == "product_query":
                keywords = user_query
                result = self._call_tool("search_products", keyword=keywords)
                return self._format_product_response(result)
            
            else:
                response = llm_service.chat(
                    [{"role": "user", "content": user_query}],
                    system_prompt=self.system_prompt
                )
                self.conversation_history.append({"role": "assistant", "content": response})
                return response
        
        except Exception as e:
            logger.error(f"Agent执行错误: {str(e)}")
            fallback_response = "抱歉，我暂时无法处理您的问题。请提供更多信息或联系人工客服。"
            self.conversation_history.append({"role": "assistant", "content": fallback_response})
            return fallback_response

    def get_conversation_history(self) -> List[Dict]:
        return self.conversation_history

    def get_tool_call_logs(self) -> List[Dict]:
        return self.tool_call_logs