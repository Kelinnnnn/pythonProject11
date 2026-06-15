import { useState, useRef, useEffect } from 'react';
import {
  Input,
  Button,
  List,
  Card,
  Badge,
  Space,
  Spin,
  Tag,
  Drawer,
  Avatar,
} from 'antd';
import {
  SendOutlined,
  StopOutlined,
  SearchOutlined,
  CustomerServiceOutlined,
  MessageOutlined,
  PlusOutlined,
  RocketOutlined,
} from '@ant-design/icons';
import { useChatStore } from '@/store';
import { chatApi } from '@/api';
import { formatRelativeTime, statusMap, typeMap, generateId } from '@/utils';
import type { Message, Conversation } from '@/types';

const { TextArea } = Input;

export default function ChatPage() {
  const {
    conversations,
    currentConversation,
    isGenerating,
    setCurrentConversation,
    addMessage,
    setGenerating,
  } = useChatStore();

  const [inputValue, setInputValue] = useState('');
  const [searchText, setSearchText] = useState('');
  const [showDrawer, setShowDrawer] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentConversation?.messages]);

  const handleSend = async () => {
    if (!inputValue.trim() || !currentConversation) return;

    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content: inputValue.trim(),
      timestamp: Date.now(),
    };

    addMessage(currentConversation.id, userMessage);
    setInputValue('');
    setGenerating(true);

    const assistantMessageId = generateId();
    addMessage(currentConversation.id, {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    });

    try {
      abortControllerRef.current = new AbortController();
      const res = await chatApi.sendMessage({
        user_query: inputValue.trim(),
        user_id: currentConversation.userId,
      });

      addMessage(currentConversation.id, {
        id: generateId(),
        role: 'assistant',
        content: res.data?.response || '暂无响应',
        timestamp: Date.now(),
      });
    } catch (error: any) {
      if (error.name !== 'CanceledError') {
        addMessage(currentConversation.id, {
          id: generateId(),
          role: 'assistant',
          content: '抱歉，发生了错误，请稍后重试。',
          timestamp: Date.now(),
        });
      }
    } finally {
      setGenerating(false);
    }
  };

  const handleStop = () => {
    abortControllerRef.current?.abort();
    setGenerating(false);
  };

  const quickQuestions = [
    '查询订单ORD001',
    '查询物流SF1234567890',
    '如何申请退款',
    '投诉商品问题',
  ];

  const filteredConversations = conversations.filter(
    (c) =>
      c.userId.includes(searchText) ||
      c.messages.some((m) => m.content.includes(searchText))
  );

  const renderMessage = (message: Message) => {
    const isUser = message.role === 'user';

    if (message.type === 'order_card' && message.metadata) {
      const order = message.metadata as any;
      return (
        <Card
          size="small"
          className="max-w-md rounded-2xl overflow-hidden"
          bordered={false}
          style={{ 
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
          }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <span className="text-lg">📦</span>
            </div>
            <div>
              <h4 className="font-semibold text-gray-800 dark:text-gray-200">订单详情</h4>
              <p className="text-xs text-gray-500">Order Details</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">订单号</span>
              <span className="font-medium text-indigo-600 dark:text-indigo-400">{order.order_id || 'ORD001'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">状态</span>
              <Tag 
                color={order.status === 'delivered' ? 'green' : order.status === 'shipped' ? 'blue' : 'orange'}
                className="px-3 py-1"
              >
                {order.status === 'delivered' ? '已送达' : order.status === 'shipped' ? '已发货' : '待处理'}
              </Tag>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">金额</span>
              <span className="font-bold text-red-500 text-lg">¥{(order.total_amount || 299).toFixed(2)}</span>
            </div>
            {order.items && (
              <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                <span className="text-sm text-gray-500">商品清单:</span>
                <div className="mt-2 space-y-1">
                  {order.items.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span>{item.product_name}</span>
                      <span className="text-gray-500">x {item.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>
      );
    }

    if (message.type === 'logistics_card' && message.metadata) {
      const logistics = message.metadata as any;
      return (
        <Card
          size="small"
          className="max-w-md rounded-2xl overflow-hidden"
          bordered={false}
          style={{ 
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
          }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center">
              <span className="text-lg">🚚</span>
            </div>
            <div>
              <h4 className="font-semibold text-gray-800 dark:text-gray-200">物流跟踪</h4>
              <p className="text-xs text-gray-500">Logistics Tracking</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">运单号</span>
              <span className="font-medium text-orange-600">{logistics.tracking_number || 'SF1234567890'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">快递公司</span>
              <span className="font-medium">{logistics.carrier || '顺丰速运'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">状态</span>
              <Tag color="blue" className="px-3 py-1">
                {logistics.status || '运输中'}
              </Tag>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">当前位置</span>
              <span>{logistics.location || '上海市浦东新区'}</span>
            </div>
            {logistics.updates && logistics.updates.length > 0 && (
              <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                <span className="text-sm text-gray-500">物流轨迹:</span>
                <div className="mt-3 space-y-2">
                  {logistics.updates.map((update: any, idx: number) => (
                    <div key={idx} className="flex items-start gap-3">
                      <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5" />
                      <div className="flex-1">
                        <p className="text-sm">{update.status}</p>
                        <p className="text-xs text-gray-400">{update.time?.slice(0, 16) || '--'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>
      );
    }

    if (message.type === 'complaint_card' && message.metadata) {
      const complaint = message.metadata as any;
      return (
        <Card
          size="small"
          className="max-w-md rounded-2xl overflow-hidden"
          bordered={false}
          style={{ 
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
          }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-400 to-rose-500 flex items-center justify-center">
              <span className="text-lg">📝</span>
            </div>
            <div>
              <h4 className="font-semibold text-gray-800 dark:text-gray-200">投诉详情</h4>
              <p className="text-xs text-gray-500">Complaint Details</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">投诉ID</span>
              <span className="font-medium text-red-600">{complaint.complaint_id || 'CMP001'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">类型</span>
              <span className="font-medium">{complaint.type || '商品质量问题'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">状态</span>
              <Tag 
                color={complaint.status === 'resolved' ? 'green' : complaint.status === 'processing' ? 'orange' : 'gray'}
                className="px-3 py-1"
              >
                {complaint.status === 'resolved' ? '已解决' : complaint.status === 'processing' ? '处理中' : '待处理'}
              </Tag>
            </div>
            <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
              <span className="text-sm text-gray-500">描述:</span>
              <p className="text-sm mt-2 text-gray-700 dark:text-gray-300">{complaint.description || '--'}</p>
            </div>
          </div>
        </Card>
      );
    }

    return (
      <div
        className={`px-4 py-3 max-w-[80%] rounded-2xl transition-all duration-200 ${
          isUser
            ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-br-md shadow-lg shadow-indigo-500/30'
            : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-bl-md'
        }`}
        style={{
          backdropFilter: 'blur(10px)',
        }}
      >
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
      </div>
    );
  };

  return (
    <div className="flex h-full flex-col lg:flex-row">
      <div className="hidden lg:block w-80 border-r border-gray-200 dark:border-gray-700 flex flex-col shrink-0 bg-white dark:bg-[#1e293b]">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold gradient-text">会话列表</h2>
            <Button
              type="primary"
              size="small"
              icon={<PlusOutlined />}
              className="rounded-lg"
              onClick={() => {
                const newConversation: Conversation = {
                  id: generateId(),
                  userId: 'user_' + Date.now(),
                  type: 'presale',
                  status: 'active',
                  messages: [],
                  createdAt: Date.now(),
                  updatedAt: Date.now(),
                  unreadCount: 0,
                };
                setCurrentConversation(newConversation);
              }}
            >
              新建
            </Button>
          </div>
          <div className="relative">
            <SearchOutlined className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="搜索会话..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              size="small"
              className="pl-10 rounded-xl"
            />
          </div>
        </div>
        <div className="flex-1 overflow-auto">
          {filteredConversations.length > 0 ? (
            <List
              dataSource={filteredConversations}
              renderItem={(item) => (
                <List.Item
                  className={`cursor-pointer px-4 py-3 transition-all duration-200 ${
                    currentConversation?.id === item.id
                      ? 'bg-indigo-50 dark:bg-indigo-900/30 border-l-2 border-indigo-500'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                  onClick={() => setCurrentConversation(item)}
                >
                  <div className="flex items-start gap-3">
                    <Badge count={item.unreadCount} className="bg-red-500">
                      <Avatar
                        icon={<CustomerServiceOutlined />}
                        className="bg-gradient-to-br from-indigo-400 to-purple-500 text-white"
                      />
                    </Badge>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-gray-800 dark:text-gray-200 truncate">
                          {item.userId}
                        </span>
                        <span className="text-xs text-gray-400 whitespace-nowrap">
                          {formatRelativeTime(item.updatedAt)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mb-2">
                        <Tag
                          color={typeMap[item.type]?.color}
                          className="text-xs px-2 py-0.5"
                        >
                          {typeMap[item.type]?.text}
                        </Tag>
                        <Tag
                          color={statusMap[item.status]?.color}
                          className="text-xs px-2 py-0.5"
                        >
                          {statusMap[item.status]?.text}
                        </Tag>
                      </div>
                      <p className="text-xs text-gray-400 truncate">
                        {item.messages[item.messages.length - 1]?.content || '暂无消息'}
                      </p>
                    </div>
                  </div>
                </List.Item>
              )}
            />
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
                <MessageOutlined className="text-gray-400 text-2xl" />
              </div>
              <h3 className="text-lg font-medium text-gray-600 dark:text-gray-400 mb-2">暂无会话</h3>
              <p className="text-sm text-gray-400">点击上方按钮创建新会话</p>
            </div>
          )}
        </div>
      </div>

      <Drawer
        title="会话列表"
        placement="left"
        onClose={() => setShowDrawer(false)}
        open={showDrawer}
        className="lg:hidden"
        width={280}
      >
        <Input
          prefix={<SearchOutlined />}
          placeholder="搜索会话..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          className="mb-4"
          size="small"
        />
        <List
          dataSource={filteredConversations}
          renderItem={(item) => (
            <List.Item
              className={`cursor-pointer px-2 py-3 ${
                currentConversation?.id === item.id ? 'bg-blue-50' : ''
              }`}
              onClick={() => {
                setCurrentConversation(item);
                setShowDrawer(false);
              }}
            >
              <List.Item.Meta
                avatar={
                  <Badge count={item.unreadCount} size="small">
                    <Avatar icon={<CustomerServiceOutlined />} />
                  </Badge>
                }
                title={item.userId}
                description={
                  <div className="flex gap-2">
                    <Tag color={typeMap[item.type]?.color}>{typeMap[item.type]?.text}</Tag>
                    <Tag color={statusMap[item.status]?.color}>{statusMap[item.status]?.text}</Tag>
                  </div>
                }
              />
            </List.Item>
          )}
        />
      </Drawer>

      <div className="flex-1 flex flex-col bg-gradient-to-br from-gray-50 to-gray-100 dark:from-[#0f172a] dark:to-[#1e293b]">
        {currentConversation ? (
          <>
            <div className="flex items-center justify-between px-4 py-3 bg-white dark:bg-[#1e293b] border-b border-gray-200 dark:border-gray-700 shadow-sm shrink-0">
              <div className="flex items-center gap-3">
                <Button
                  type="text"
                  icon={<MessageOutlined />}
                  onClick={() => setShowDrawer(true)}
                  className="lg:hidden"
                />
                <Badge count={currentConversation.unreadCount} className="bg-red-500">
                  <Avatar
                    icon={<CustomerServiceOutlined />}
                    className="bg-gradient-to-br from-indigo-400 to-purple-500 text-white"
                  />
                </Badge>
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-200">{currentConversation.userId}</h3>
                  <span className="text-xs text-gray-500">
                    {typeMap[currentConversation.type]?.text} · {statusMap[currentConversation.status]?.text}
                  </span>
                </div>
              </div>
              <span className="text-xs text-gray-400">
                {formatRelativeTime(currentConversation.updatedAt)}
              </span>
            </div>

            <div className="flex-1 overflow-auto p-4 space-y-4">
              {currentConversation.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex animate-slide-up ${msg.role === 'user' ? 'justify-end' : 'justify-start'} gap-3`}
                >
                  {msg.role !== 'user' && (
                    <Avatar
                      icon={<CustomerServiceOutlined />}
                      className="w-9 h-9 shrink-0 bg-gradient-to-br from-indigo-400 to-purple-500 text-white"
                    />
                  )}
                  <div className={msg.role === 'user' ? 'flex items-end' : ''}>
                    {renderMessage(msg)}
                  </div>
                </div>
              ))}

              {isGenerating && (
                <div className="flex justify-start gap-3 animate-fade-in">
                  <Avatar
                    icon={<CustomerServiceOutlined />}
                    className="w-9 h-9 shrink-0 bg-gradient-to-br from-indigo-400 to-purple-500 text-white"
                  />
                  <div className="bg-gray-100 dark:bg-gray-800 px-4 py-3 rounded-xl rounded-bl-md">
                    <div className="flex items-center gap-2">
                      <Spin size="small" className="text-indigo-500" />
                      <span className="text-sm text-gray-500">正在思考...</span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            <div className="flex flex-col border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1e293b] shrink-0">
              <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-2">
                  <RocketOutlined className="text-sm text-amber-500" />
                  <span className="text-xs text-gray-400">快捷问题</span>
                </div>
                <Space wrap className="gap-1.5 mt-2">
                  {quickQuestions.map((q) => (
                    <Tag
                      key={q}
                      className="cursor-pointer bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 dark:from-gray-800 dark:hover:from-gray-700 dark:hover:to-gray-700 dark:to-gray-900 transition-all duration-200 rounded-full px-2.5 py-0.5 text-xs"
                      onClick={() => setInputValue(q)}
                    >
                      {q}
                    </Tag>
                  ))}
                </Space>
              </div>

              <div className="p-4 safe-area-bottom">
                <div className="flex gap-3">
                  <div className="flex-1">
                    <TextArea
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onPressEnter={(e) => {
                        if (!e.shiftKey) {
                          e.preventDefault();
                          handleSend();
                        }
                      }}
                      placeholder="输入消息... (Shift+Enter换行)"
                      autoSize={{ minRows: 1, maxRows: 3 }}
                      disabled={isGenerating}
                      className="resize-none rounded-xl border-gray-200 dark:border-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    {isGenerating ? (
                      <Button
                        danger
                        icon={<StopOutlined />}
                        onClick={handleStop}
                        size="large"
                        className="h-full rounded-xl"
                      >
                        停止
                      </Button>
                    ) : (
                      <Button
                        type="primary"
                        icon={<SendOutlined />}
                        onClick={handleSend}
                        disabled={!inputValue.trim()}
                        size="large"
                        className="h-full rounded-xl gradient-primary btn-glow"
                      >
                        发送
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/50 dark:to-purple-900/50 flex items-center justify-center mb-6 animate-float">
              <CustomerServiceOutlined className="text-4xl text-indigo-500" />
            </div>
            <h3 className="text-2xl font-bold gradient-text mb-2">欢迎使用智能客服</h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-md mb-6">
              选择一个会话开始聊天，或发送消息创建新会话。
              <br />
              当前订单数据来自Mock服务（模拟数据），用于演示功能。
            </p>
            {!isMobile && (
              <Button
                type="primary"
                size="large"
                icon={<SendOutlined />}
                onClick={() => {
                  const newConversation: Conversation = {
                    id: generateId(),
                    userId: 'user_' + Date.now(),
                    type: 'presale',
                    status: 'active',
                    messages: [],
                    createdAt: Date.now(),
                    updatedAt: Date.now(),
                    unreadCount: 0,
                  };
                  setCurrentConversation(newConversation);
                }}
                className="rounded-xl px-8 btn-glow gradient-primary"
              >
                开始对话
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
