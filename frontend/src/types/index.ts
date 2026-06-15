// 对话相关类型
export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  type?: 'text' | 'order_card' | 'logistics_card' | 'complaint_card';
  metadata?: Record<string, unknown>;
}

export interface Conversation {
  id: string;
  userId: string;
  type: 'presale' | 'order' | 'logistics' | 'complaint';
  status: 'active' | 'completed' | 'error';
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  unreadCount: number;
}

export interface ChatRequest {
  user_query: string;
  user_id?: string;
}

export interface ChatResponse {
  response: string;
  intent?: string;
  tool_used?: string;
  conversation_id?: string;
}

// Agent任务相关类型
export interface AgentTask {
  id: string;
  userQuestion: string;
  executionTime: number;
  tools: string[];
  status: 'running' | 'success' | 'failed';
  createdAt: number;
  steps: AgentStep[];
}

export interface AgentStep {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'success' | 'failed';
  input: Record<string, unknown>;
  output: Record<string, unknown>;
  duration: number;
  error?: string;
}

export interface KPIData {
  totalConversations: number;
  toolSuccessRate: number;
  ragHitRate: number;
  modelAccuracy: number;
  errorConversations: number;
}

// RAG知识库相关类型
export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export interface SearchResult {
  question: string;
  answer: string;
  score: number;
  type: 'vector' | 'keyword';
}

// 文档知识库相关类型
export interface DocumentItem {
  name: string;
  collection: string;
  collection_label: string;
  chunks_count: number;
  upload_time: number;
}

export interface DocumentSearchResult {
  content: string;
  doc_name: string;
  collection: string;
  collection_label: string;
  score: number;
}

export interface CollectionStats {
  label: string;
  document_count: number;
  chunk_count: number;
}

// LoRA训练相关类型
export interface TrainingConfig {
  baseModel: string;
  loraRank: number;
  loraAlpha: number;
  batchSize: number;
  epochs: number;
  learningRate: number;
}

export interface TrainingProgress {
  epoch: number;
  totalEpochs: number;
  loss: number;
  progress: number;
  status: 'idle' | 'training' | 'completed' | 'error';
}

export interface ModelComparison {
  baseModelAnswer: string;
  loraModelAnswer: string;
  accuracy: number;
}

// 日志相关类型
export interface LogEntry {
  id: string;
  type: 'chat' | 'tool' | 'model' | 'error';
  level: 'info' | 'warning' | 'error';
  message: string;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

// 系统配置类型
export interface SystemConfig {
  apiUrl: string;
  apiKey: string;
  theme: 'light' | 'dark';
  fontSize: 'small' | 'medium' | 'large';
  retentionDays: number;
  mockOrderEnabled: boolean;
  mockLogisticsEnabled: boolean;
  mockComplaintEnabled: boolean;
}

// API响应类型
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// 订单数据
export interface Order {
  order_id: string;
  user_id: string;
  status: 'pending' | 'shipped' | 'delivered';
  total_amount: number;
  items: Array<{
    product_name: string;
    quantity: number;
    price: number;
  }>;
  create_time: string;
  ship_time?: string;
  deliver_time?: string;
}

// 物流数据
export interface Logistics {
  tracking_number: string;
  order_id: string;
  carrier: string;
  status: string;
  location: string;
  updates: Array<{
    time: string;
    status: string;
    location: string;
  }>;
}

// 投诉数据
export interface Complaint {
  complaint_id: string;
  user_id: string;
  order_id: string;
  type: string;
  description: string;
  status: 'processing' | 'resolved' | 'pending';
  create_time: string;
  handler?: string;
  resolution?: string;
}