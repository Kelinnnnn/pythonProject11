import type {
  Conversation,
  AgentTask,
  KPIData,
  FAQItem,
  LogEntry,
  SystemConfig,
  Order,
  Logistics,
} from '@/types';

// 模拟订单数据（必须先定义）
export const mockOrder: Order = {
  order_id: 'ORD001',
  user_id: 'U1001',
  status: 'shipped',
  total_amount: 299.0,
  items: [
    { product_name: '无线蓝牙耳机', quantity: 1, price: 299.0 },
  ],
  create_time: '2024-01-15 10:30:00',
  ship_time: '2024-01-16 14:20:00',
};

// 模拟物流数据（必须先定义）
export const mockLogistics: Logistics = {
  tracking_number: 'SF1234567890',
  order_id: 'ORD001',
  carrier: '顺丰速运',
  status: 'in_transit',
  location: '上海市浦东新区',
  updates: [
    { time: '2024-01-16 14:20:00', status: '快件已揽收', location: '深圳市南山区' },
    { time: '2024-01-16 22:30:00', status: '快件已发出', location: '深圳集散中心' },
    { time: '2024-01-17 08:15:00', status: '快件到达', location: '上海转运中心' },
    { time: '2024-01-17 14:00:00', status: '正在派送', location: '上海市浦东新区' },
  ],
};

// 模拟对话列表
export const mockConversations: Conversation[] = [
  {
    id: 'conv-001',
    userId: 'U1001',
    type: 'order',
    status: 'active',
    messages: [
      {
        id: 'msg-001',
        role: 'user',
        content: '我想查询一下我的订单ORD001',
        timestamp: Date.now() - 3600000,
      },
      {
        id: 'msg-002',
        role: 'assistant',
        content: '好的，我来帮您查询订单信息。',
        timestamp: Date.now() - 3500000,
      },
      {
        id: 'msg-003',
        role: 'assistant',
        content: '您的订单ORD001已发货，正在运输中。',
        timestamp: Date.now() - 3400000,
        type: 'order_card',
      },
    ],
    createdAt: Date.now() - 3600000,
    updatedAt: Date.now() - 3400000,
    unreadCount: 0,
  },
  {
    id: 'conv-002',
    userId: 'U1002',
    type: 'logistics',
    status: 'completed',
    messages: [
      {
        id: 'msg-004',
        role: 'user',
        content: '我的快递到哪了？单号SF1234567890',
        timestamp: Date.now() - 7200000,
      },
      {
        id: 'msg-005',
        role: 'assistant',
        content: '您的快递已到达上海市浦东新区，正在派送中。',
        timestamp: Date.now() - 7100000,
      },
    ],
    createdAt: Date.now() - 7200000,
    updatedAt: Date.now() - 7100000,
    unreadCount: 0,
  },
  {
    id: 'conv-003',
    userId: 'U1003',
    type: 'complaint',
    status: 'error',
    messages: [
      {
        id: 'msg-006',
        role: 'user',
        content: '我要投诉商品质量问题',
        timestamp: Date.now() - 10800000,
      },
      {
        id: 'msg-007',
        role: 'assistant',
        content: '抱歉，系统处理出现错误，请稍后再试。',
        timestamp: Date.now() - 10700000,
      },
    ],
    createdAt: Date.now() - 10800000,
    updatedAt: Date.now() - 10700000,
    unreadCount: 2,
  },
];

// 模拟Agent任务列表
export const mockAgentTasks: AgentTask[] = [
  {
    id: 'task-001',
    userQuestion: '查询订单ORD001的状态',
    executionTime: 1250,
    tools: ['get_order_by_id'],
    status: 'success',
    createdAt: Date.now() - 3600000,
    steps: [
      {
        id: 'step-001',
        name: '意图识别',
        status: 'success',
        input: { query: '查询订单ORD001的状态' },
        output: { intent: 'order_query' },
        duration: 120,
      },
      {
        id: 'step-002',
        name: '实体提取',
        status: 'success',
        input: { query: '查询订单ORD001的状态' },
        output: { order_id: 'ORD001' },
        duration: 80,
      },
      {
        id: 'step-003',
        name: '知识库检索',
        status: 'success',
        input: {},
        output: { results: [] },
        duration: 200,
      },
      {
        id: 'step-004',
        name: '工具调用',
        status: 'success',
        input: { order_id: 'ORD001' },
        output: { order: mockOrder },
        duration: 350,
      },
      {
        id: 'step-005',
        name: '结果组装',
        status: 'success',
        input: {},
        output: { response: '您的订单已发货...' },
        duration: 500,
      },
    ],
  },
  {
    id: 'task-002',
    userQuestion: '物流跟踪SF1234567890',
    executionTime: 980,
    tools: ['get_tracking_info'],
    status: 'success',
    createdAt: Date.now() - 7200000,
    steps: [
      {
        id: 'step-006',
        name: '意图识别',
        status: 'success',
        input: { query: '物流跟踪SF1234567890' },
        output: { intent: 'logistics_query' },
        duration: 100,
      },
      {
        id: 'step-007',
        name: '实体提取',
        status: 'success',
        input: { query: '物流跟踪SF1234567890' },
        output: { tracking_number: 'SF1234567890' },
        duration: 70,
      },
      {
        id: 'step-008',
        name: '知识库检索',
        status: 'success',
        input: {},
        output: { results: [] },
        duration: 180,
      },
      {
        id: 'step-009',
        name: '工具调用',
        status: 'success',
        input: { tracking_number: 'SF1234567890' },
        output: { logistics: mockLogistics },
        duration: 330,
      },
      {
        id: 'step-010',
        name: '结果组装',
        status: 'success',
        input: {},
        output: { response: '您的快递正在派送中...' },
        duration: 300,
      },
    ],
  },
  {
    id: 'task-003',
    userQuestion: '如何申请退款',
    executionTime: 2100,
    tools: ['knowledge_base'],
    status: 'success',
    createdAt: Date.now() - 10800000,
    steps: [
      {
        id: 'step-011',
        name: '意图识别',
        status: 'success',
        input: { query: '如何申请退款' },
        output: { intent: 'faq' },
        duration: 110,
      },
      {
        id: 'step-012',
        name: '知识库检索',
        status: 'success',
        input: { query: '如何申请退款' },
        output: {
          results: [
            {
              question: '如何申请退款？',
              answer: '订单完成后，您可以在订单详情页申请退款。退款会在3-5个工作日内原路返回。',
              score: 0.95,
            },
          ],
        },
        duration: 1500,
      },
      {
        id: 'step-013',
        name: '结果组装',
        status: 'success',
        input: {},
        output: { response: '您可以在订单详情页申请退款...' },
        duration: 490,
      },
    ],
  },
];

// 模拟KPI数据
export const mockKPIData: KPIData = {
  totalConversations: 1256,
  toolSuccessRate: 94.5,
  ragHitRate: 87.3,
  modelAccuracy: 91.2,
  errorConversations: 32,
};

// 模拟FAQ列表
export const mockFAQList: FAQItem[] = [
  {
    id: 'faq-001',
    question: '如何查询订单状态？',
    answer: '您可以通过订单ID查询订单状态，或者提供您的用户ID查询所有订单。',
    tags: ['订单', '售前'],
    createdAt: Date.now() - 86400000 * 30,
    updatedAt: Date.now() - 86400000 * 7,
  },
  {
    id: 'faq-002',
    question: '如何查询物流信息？',
    answer: '您可以提供物流单号查询物流跟踪信息，或者提供订单ID，我会帮您查询对应的物流信息。',
    tags: ['物流'],
    createdAt: Date.now() - 86400000 * 25,
    updatedAt: Date.now() - 86400000 * 5,
  },
  {
    id: 'faq-003',
    question: '退货政策是什么？',
    answer: '我们支持7天无理由退货。商品需保持完好无损，配件齐全。请在收到商品后7天内申请退货。',
    tags: ['售后'],
    createdAt: Date.now() - 86400000 * 20,
    updatedAt: Date.now() - 86400000 * 3,
  },
];

// 模拟日志列表
export const mockLogs: LogEntry[] = [
  {
    id: 'log-001',
    type: 'chat',
    level: 'info',
    message: '用户U1001发起会话咨询',
    timestamp: Date.now() - 3600000,
  },
  {
    id: 'log-002',
    type: 'tool',
    level: 'info',
    message: '调用工具get_order_by_id成功',
    timestamp: Date.now() - 3500000,
    metadata: { order_id: 'ORD001' },
  },
  {
    id: 'log-003',
    type: 'model',
    level: 'info',
    message: '模型推理完成，耗时120ms',
    timestamp: Date.now() - 3400000,
  },
  {
    id: 'log-004',
    type: 'error',
    level: 'error',
    message: 'RAG检索失败：向量数据库连接超时',
    timestamp: Date.now() - 10800000,
  },
];

// 模拟系统配置
export const mockSystemConfig: SystemConfig = {
  apiUrl: 'http://localhost:8000',
  apiKey: '',
  theme: 'light',
  fontSize: 'medium',
  retentionDays: 30,
  mockOrderEnabled: true,
  mockLogisticsEnabled: true,
  mockComplaintEnabled: true,
};

// 模拟训练进度
export const mockTrainingProgress = {
  epoch: 3,
  totalEpochs: 10,
  loss: 0.125,
  progress: 30,
  status: 'training' as const,
};

// 模拟模型对比
export const mockModelComparison = {
  baseModelAnswer:
    '您好，我可以帮您查询订单信息。请提供您的订单号或用户ID。',
  loraModelAnswer:
    '好的，我来帮您查询订单。请问您的订单号是多少？',
  accuracy: 85.5,
};