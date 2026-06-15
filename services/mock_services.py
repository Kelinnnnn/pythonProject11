import random
from datetime import datetime, timedelta
from typing import Dict, List, Optional


mock_orders = {
    "ORD001": {
        "order_id": "ORD001",
        "user_id": "U1001",
        "status": "shipped",
        "total_amount": 299.00,
        "items": [
            {"product_name": "无线蓝牙耳机", "quantity": 1, "price": 299.00}
        ],
        "create_time": "2024-01-15 10:30:00",
        "ship_time": "2024-01-16 14:20:00"
    },
    "ORD002": {
        "order_id": "ORD002",
        "user_id": "U1001",
        "status": "pending",
        "total_amount": 159.00,
        "items": [
            {"product_name": "USB-C数据线", "quantity": 2, "price": 79.50}
        ],
        "create_time": "2024-01-17 09:15:00",
        "ship_time": None
    },
    "ORD003": {
        "order_id": "ORD003",
        "user_id": "U1002",
        "status": "delivered",
        "total_amount": 599.00,
        "items": [
            {"product_name": "智能手表", "quantity": 1, "price": 599.00}
        ],
        "create_time": "2024-01-10 16:45:00",
        "ship_time": "2024-01-11 11:30:00",
        "deliver_time": "2024-01-14 09:20:00"
    }
}

mock_logistics = {
    "SF1234567890": {
        "tracking_number": "SF1234567890",
        "order_id": "ORD001",
        "carrier": "顺丰速运",
        "status": "in_transit",
        "location": "上海市浦东新区",
        "updates": [
            {"time": "2024-01-16 14:20:00", "status": "快件已揽收", "location": "深圳市南山区"},
            {"time": "2024-01-16 22:30:00", "status": "快件已发出", "location": "深圳集散中心"},
            {"time": "2024-01-17 08:15:00", "status": "快件到达", "location": "上海转运中心"},
            {"time": "2024-01-17 14:00:00", "status": "正在派送", "location": "上海市浦东新区"}
        ]
    },
    "YT9876543210": {
        "tracking_number": "YT9876543210",
        "order_id": "ORD003",
        "carrier": "圆通速递",
        "status": "delivered",
        "location": "北京市朝阳区",
        "updates": [
            {"time": "2024-01-11 11:30:00", "status": "快件已揽收", "location": "广州市天河区"},
            {"time": "2024-01-12 06:45:00", "status": "快件已发出", "location": "广州转运中心"},
            {"time": "2024-01-13 15:20:00", "status": "快件到达", "location": "北京集散中心"},
            {"time": "2024-01-14 09:20:00", "status": "已签收", "location": "北京市朝阳区"}
        ]
    }
}

mock_complaints = {
    "CMP001": {
        "complaint_id": "CMP001",
        "user_id": "U1001",
        "order_id": "ORD001",
        "type": "delivery_delay",
        "description": "物流更新不及时，超过预计送达时间",
        "status": "processing",
        "create_time": "2024-01-17 10:00:00",
        "handler": "客服专员小王"
    },
    "CMP002": {
        "complaint_id": "CMP002",
        "user_id": "U1002",
        "order_id": "ORD003",
        "type": "product_quality",
        "description": "收到的智能手表屏幕有划痕",
        "status": "resolved",
        "create_time": "2024-01-15 14:30:00",
        "resolve_time": "2024-01-16 16:00:00",
        "handler": "客服专员小李",
        "resolution": "已为用户更换新品"
    }
}

mock_products = {
    "P001": {"name": "无线蓝牙耳机", "price": 299.00, "stock": 156, "description": "高品质音效，超长续航"},
    "P002": {"name": "USB-C数据线", "price": 79.50, "stock": 520, "description": "快充支持，编织材质"},
    "P003": {"name": "智能手表", "price": 599.00, "stock": 89, "description": "心率监测，运动追踪"}
}


class OrderService:
    @staticmethod
    def get_order_by_id(order_id: str) -> Optional[Dict]:
        return mock_orders.get(order_id)

    @staticmethod
    def get_orders_by_user(user_id: str) -> List[Dict]:
        return [order for order in mock_orders.values() if order["user_id"] == user_id]

    @staticmethod
    def create_order(user_id: str, items: List[Dict]) -> Dict:
        order_id = f"ORD{str(len(mock_orders) + 1).zfill(3)}"
        total_amount = sum(item["price"] * item["quantity"] for item in items)
        order = {
            "order_id": order_id,
            "user_id": user_id,
            "status": "pending",
            "total_amount": total_amount,
            "items": items,
            "create_time": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "ship_time": None
        }
        mock_orders[order_id] = order
        return order


class LogisticsService:
    @staticmethod
    def get_tracking_info(tracking_number: str) -> Optional[Dict]:
        return mock_logistics.get(tracking_number)

    @staticmethod
    def get_tracking_by_order(order_id: str) -> Optional[Dict]:
        for tracking in mock_logistics.values():
            if tracking["order_id"] == order_id:
                return tracking
        return None


class ComplaintService:
    @staticmethod
    def get_complaint(complaint_id: str) -> Optional[Dict]:
        return mock_complaints.get(complaint_id)

    @staticmethod
    def get_complaints_by_user(user_id: str) -> List[Dict]:
        return [comp for comp in mock_complaints.values() if comp["user_id"] == user_id]

    @staticmethod
    def create_complaint(user_id: str, order_id: str, complaint_type: str, description: str) -> Dict:
        complaint_id = f"CMP{str(len(mock_complaints) + 1).zfill(3)}"
        complaint = {
            "complaint_id": complaint_id,
            "user_id": user_id,
            "order_id": order_id,
            "type": complaint_type,
            "description": description,
            "status": "processing",
            "create_time": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "handler": random.choice(["客服专员小王", "客服专员小李", "客服专员小张"])
        }
        mock_complaints[complaint_id] = complaint
        return complaint


class ProductService:
    @staticmethod
    def get_product(product_id: str) -> Optional[Dict]:
        return mock_products.get(product_id)

    @staticmethod
    def search_products(keyword: str) -> List[Dict]:
        keyword = keyword.lower()
        return [prod for prod in mock_products.values() if keyword in prod["name"].lower() or keyword in prod["description"].lower()]

    @staticmethod
    def get_all_products() -> List[Dict]:
        return list(mock_products.values())