from typing import List, Dict, Optional, Callable
from pydantic import BaseModel, Field
from services.mock_services import OrderService, LogisticsService, ComplaintService, ProductService


class Tool:
    def __init__(self, name: str, description: str, func: Callable, args_schema=None):
        self.name = name
        self.description = description
        self.func = func
        self.args_schema = args_schema
    
    def run(self, **kwargs):
        return self.func(**kwargs)


class GetOrderByIdInput(BaseModel):
    order_id: str = Field(description="订单ID，格式如ORD001")


def get_order_by_id(order_id: str) -> str:
    order = OrderService.get_order_by_id(order_id)
    if order:
        return str(order)
    return f"未找到订单ID为{order_id}的订单"


class GetOrdersByUserInput(BaseModel):
    user_id: str = Field(description="用户ID，格式如U1001")


def get_orders_by_user(user_id: str) -> str:
    orders = OrderService.get_orders_by_user(user_id)
    if orders:
        return str(orders)
    return f"用户{user_id}没有找到任何订单"


class GetTrackingInfoInput(BaseModel):
    tracking_number: str = Field(description="物流单号，如SF1234567890")


def get_tracking_info(tracking_number: str) -> str:
    tracking = LogisticsService.get_tracking_info(tracking_number)
    if tracking:
        return str(tracking)
    return f"未找到物流单号为{tracking_number}的物流信息"


class GetTrackingByOrderInput(BaseModel):
    order_id: str = Field(description="订单ID，格式如ORD001")


def get_tracking_by_order(order_id: str) -> str:
    tracking = LogisticsService.get_tracking_by_order(order_id)
    if tracking:
        return str(tracking)
    return f"订单{order_id}暂无物流信息"


class GetComplaintInput(BaseModel):
    complaint_id: str = Field(description="投诉ID，格式如CMP001")


def get_complaint(complaint_id: str) -> str:
    complaint = ComplaintService.get_complaint(complaint_id)
    if complaint:
        return str(complaint)
    return f"未找到投诉ID为{complaint_id}的投诉记录"


class GetComplaintsByUserInput(BaseModel):
    user_id: str = Field(description="用户ID，格式如U1001")


def get_complaints_by_user(user_id: str) -> str:
    complaints = ComplaintService.get_complaints_by_user(user_id)
    if complaints:
        return str(complaints)
    return f"用户{user_id}没有投诉记录"


class SearchProductsInput(BaseModel):
    keyword: str = Field(description="搜索关键词，如'耳机'、'手表'")


def search_products(keyword: str) -> str:
    products = ProductService.search_products(keyword)
    if products:
        return str(products)
    return f"未找到与'{keyword}'相关的商品"


def get_all_products() -> str:
    products = ProductService.get_all_products()
    return str(products)


def get_all_tools() -> List[Tool]:
    return [
        Tool("get_order_by_id", "根据订单ID查询订单详细信息，包括订单状态、商品列表、金额等", get_order_by_id),
        Tool("get_orders_by_user", "根据用户ID查询该用户的所有订单列表", get_orders_by_user),
        Tool("get_tracking_info", "根据物流单号查询物流跟踪信息，包括当前位置、运输状态、更新记录等", get_tracking_info),
        Tool("get_tracking_by_order", "根据订单ID查询对应的物流跟踪信息", get_tracking_by_order),
        Tool("get_complaint", "根据投诉ID查询投诉详细信息，包括投诉类型、状态、处理进度等", get_complaint),
        Tool("get_complaints_by_user", "根据用户ID查询该用户的所有投诉记录", get_complaints_by_user),
        Tool("search_products", "根据关键词搜索商品信息，用于售前咨询中的商品查询", search_products),
        Tool("get_all_products", "获取所有商品列表，用于售前咨询", get_all_products)
    ]