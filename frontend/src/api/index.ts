import axios, { AxiosInstance, AxiosError } from 'axios';
import { message } from 'antd';

// 获取API基础URL
const getBaseURL = () => {
  return import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
};

// 创建axios实例
const api: AxiosInstance = axios.create({
  baseURL: getBaseURL(),
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError) => {
    const errorMessage = (error.response?.data as any)?.detail || error.message || '请求失败';
    message.error(errorMessage);
    return Promise.reject(error);
  }
);

export default api;

// ==================== Chat对话接口 ====================
export const chatApi = {
  sendMessage: (params: { user_query: string; user_id?: string }) =>
    api.post('/api/chat', params),
  
  getHistory: () => api.get('/api/chat/history'),
};

// ==================== 业务查询接口 ====================
export const orderApi = {
  queryById: (params: { order_id?: string; user_id?: string }) =>
    api.post('/api/order/query', params),
};

export const logisticsApi = {
  queryByTracking: (params: { tracking_number?: string; order_id?: string }) =>
    api.post('/api/logistics/query', params),
};

export const complaintApi = {
  queryById: (params: { complaint_id?: string; user_id?: string }) =>
    api.post('/api/complaint/query', params),
};

export const productApi = {
  search: (params: { keyword?: string }) =>
    api.post('/api/product/search', params),
};

// ==================== Agent任务监控接口 ====================
export const agentApi = {
  // 获取任务列表
  getTasks: () => api.get('/api/agent/tasks'),
  
  // 获取单个任务详情
  getTask: (taskId: string) => api.get(`/api/agent/task/${taskId}`),
  
  // 获取KPI数据
  getKPI: () => api.get('/api/agent/kpi'),
};

// ==================== RAG知识库接口 ====================
export const ragApi = {
  // FAQ相关
  getFAQs: () => api.get('/api/rag/faqs'),
  
  addFAQ: (params: { question: string; answer: string; tags?: string[] }) =>
    api.post('/api/rag/faq', params),
  
  updateFAQ: (faqId: string, params: { question?: string; answer?: string; tags?: string[] }) =>
    api.put(`/api/rag/faq/${faqId}`, params),
  
  deleteFAQ: (faqId: string) => api.delete(`/api/rag/faq/${faqId}`),
  
  // FAQ检索测试
  searchTest: (params: { query: string; top_k?: number }) =>
    api.post('/api/rag/search', params),
  
  // 重新向量化
  vectorize: () => api.post('/api/rag/vectorize'),
  
  // 文档知识库相关
  // 上传文档
  uploadDocument: (file: File, collection: string) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('collection', collection);
    return api.post('/api/rag/document/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  
  // 文档检索
  searchDocuments: (params: { query: string; collections?: string[]; top_k?: number }) =>
    api.post('/api/rag/document/search', params),
  
  // 获取文档列表
  getDocuments: (collection?: string) => 
    api.get('/api/rag/documents', { params: { collection } }),
  
  // 删除文档
  deleteDocument: (docName: string, collection: string) =>
    api.delete('/api/rag/document', { params: { doc_name: docName, collection } }),
  
  // 清空文档库
  clearCollection: (collectionName: string) =>
    api.delete(`/api/rag/collection/${collectionName}`),
  
  // 获取文档库统计
  getCollectionStats: () => api.get('/api/rag/collection/stats'),
  
  // 获取文档库列表
  getCollections: () => api.get('/api/rag/collections'),
};

// ==================== 系统接口 ====================
export const systemApi = {
  // 健康检查
  health: () => api.get('/api/health'),
  
  // 获取系统日志
  getLogs: (params?: { type?: string; level?: string; limit?: number }) =>
    api.get('/api/system/logs', { params }),
  
  // 获取系统配置
  getConfig: () => api.get('/api/system/config'),
  
  // 更新系统配置
  updateConfig: (params: {
    api_url?: string;
    api_key?: string;
    mock_order_enabled?: boolean;
    mock_logistics_enabled?: boolean;
    mock_complaint_enabled?: boolean;
  }) => api.put('/api/system/config', params),
};