import { useState, useRef, useEffect, useCallback } from 'react';
import { Avatar, Spin, Tag } from 'antd';
import { PureMultimodalInput } from '@/components/ui/multimodal-ai-chat-input';
import { CustomerServiceOutlined, ClockCircleOutlined, AlertOutlined } from '@ant-design/icons';
import { useChatStore } from '@/store';
import { chatApi } from '@/api';
import { generateId } from '@/utils';
import type { Message, Conversation } from '@/types';

interface Attachment {
  url: string;
  name: string;
  contentType: string;
  size: number;
}

const TIMEOUT_DURATION = 2 * 60 * 1000;

export default function CustomerChatPage() {
  const { setCurrentConversation, addConversation, addMessage, setGenerating } = useChatStore();

  const [currentConversation, setCurrentConversationState] = useState<Conversation | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [timeLeft, setTimeLeft] = useState(TIMEOUT_DURATION / 1000);
  const [isTimeout, setIsTimeout] = useState(false);
  const [isAutoEnded, setIsAutoEnded] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentConversation?.messages]);

  useEffect(() => {
    const newConversation: Conversation = {
      id: generateId(),
      userId: 'customer_' + Date.now(),
      type: 'presale',
      status: 'active',
      messages: [
        {
          id: generateId(),
          role: 'assistant',
          content: '您好！我是智能客服，很高兴为您服务。请问有什么可以帮助您的？',
          timestamp: Date.now(),
        },
      ],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      unreadCount: 1,
    };
    setCurrentConversation(newConversation);
    setCurrentConversationState(newConversation);
    addConversation(newConversation);
  }, []);

  useEffect(() => {
    if (!isGenerating && currentConversation && !isAutoEnded) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      setTimeLeft(TIMEOUT_DURATION / 1000);
      
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimeout();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [currentConversation?.messages, isGenerating]);

  const handleTimeout = () => {
    setIsTimeout(true);
    setIsAutoEnded(true);
    
    const endMessage: Message = {
      id: generateId(),
      role: 'assistant',
      content: '会话已自动结束（超过2分钟未响应）。如需帮助，请重新开始对话。',
      timestamp: Date.now(),
    };
    
    if (currentConversation) {
      addMessage(currentConversation.id, endMessage);
      setCurrentConversation({
        ...currentConversation,
        status: 'completed',
        updatedAt: Date.now(),
      });
      setCurrentConversationState({
        ...currentConversation,
        status: 'completed',
        messages: [...currentConversation.messages, endMessage],
        updatedAt: Date.now(),
      });
    }
  };

  const handleSendMessage = useCallback(async ({ input, attachments }: { input: string; attachments: Attachment[] }) => {
    if (!input.trim() && attachments.length === 0) return;
    if (!currentConversation) return;
    if (isAutoEnded) {
      setIsTimeout(false);
      setIsAutoEnded(false);
      setTimeLeft(TIMEOUT_DURATION / 1000);
    }

    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content: input.trim(),
      timestamp: Date.now(),
    };

    addMessage(currentConversation.id, userMessage);
    setCurrentConversationState({
      ...currentConversation,
      messages: [...currentConversation.messages, userMessage],
      updatedAt: Date.now(),
    });
    setGenerating(true);
    setIsGenerating(true);

    try {
      abortControllerRef.current = new AbortController();
      const res = await chatApi.sendMessage({
        user_query: input.trim(),
        user_id: currentConversation.userId,
      });

      const responseMessage: Message = {
        id: generateId(),
        role: 'assistant',
        content: res.data?.response || '暂无响应',
        timestamp: Date.now(),
      };

      addMessage(currentConversation.id, responseMessage);
      setCurrentConversationState({
        ...currentConversation,
        messages: [...currentConversation.messages, userMessage, responseMessage],
        updatedAt: Date.now(),
      });
    } catch (error: any) {
      if (error.name !== 'CanceledError') {
        const errorMessage: Message = {
          id: generateId(),
          role: 'assistant',
          content: '抱歉，发生了错误，请稍后重试。',
          timestamp: Date.now(),
        };
        addMessage(currentConversation.id, errorMessage);
        setCurrentConversationState({
          ...currentConversation,
          messages: [...currentConversation.messages, userMessage, errorMessage],
          updatedAt: Date.now(),
        });
      }
    } finally {
      setGenerating(false);
      setIsGenerating(false);
    }
  }, [currentConversation, addMessage, setGenerating]);

  const handleStop = () => {
    abortControllerRef.current?.abort();
    setGenerating(false);
    setIsGenerating(false);
  };

  const renderMessage = (message: Message) => {
    const isUser = message.role === 'user';

    if (message.type === 'order_card' && message.metadata) {
      const order = message.metadata as any;
      return (
        <div className="max-w-md rounded-2xl overflow-hidden animate-scale-in bg-white shadow-lg p-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
              <span className="text-lg">📦</span>
            </div>
            <div>
              <h4 className="font-semibold text-gray-800">订单详情</h4>
              <p className="text-xs text-gray-500">Order Details</p>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50">
              <span className="text-sm text-gray-500">订单号</span>
              <span className="font-medium text-indigo-600">{order.order_id || 'ORD001'}</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50">
              <span className="text-sm text-gray-500">状态</span>
              <Tag color={order.status === 'delivered' ? 'green' : order.status === 'shipped' ? 'blue' : 'orange'} className="px-3 py-1 rounded-full">
                {order.status === 'delivered' ? '已送达' : order.status === 'shipped' ? '已发货' : '待处理'}
              </Tag>
            </div>
            <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50">
              <span className="text-sm text-gray-500">金额</span>
              <span className="font-bold text-red-500 text-lg">¥{(order.total_amount || 299).toFixed(2)}</span>
            </div>
          </div>
        </div>
      );
    }

    if (message.type === 'logistics_card' && message.metadata) {
      const logistics = message.metadata as any;
      return (
        <div className="max-w-md rounded-2xl overflow-hidden animate-scale-in bg-white shadow-lg p-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center">
              <span className="text-lg">🚚</span>
            </div>
            <div>
              <h4 className="font-semibold text-gray-800">物流跟踪</h4>
              <p className="text-xs text-gray-500">Logistics Tracking</p>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50">
              <span className="text-sm text-gray-500">运单号</span>
              <span className="font-medium text-orange-600">{logistics.tracking_number || 'SF1234567890'}</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50">
              <span className="text-sm text-gray-500">状态</span>
              <Tag color="blue" className="px-3 py-1 rounded-full">{logistics.status || '运输中'}</Tag>
            </div>
          </div>
        </div>
      );
    }

    if (message.type === 'complaint_card' && message.metadata) {
      const complaint = message.metadata as any;
      return (
        <div className="max-w-md rounded-2xl overflow-hidden animate-scale-in bg-white shadow-lg p-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-400 to-rose-500 flex items-center justify-center">
              <span className="text-lg">📝</span>
            </div>
            <div>
              <h4 className="font-semibold text-gray-800">投诉详情</h4>
              <p className="text-xs text-gray-500">Complaint Details</p>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50">
              <span className="text-sm text-gray-500">投诉ID</span>
              <span className="font-medium text-red-600">{complaint.complaint_id || 'CMP001'}</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50">
              <span className="text-sm text-gray-500">类型</span>
              <span className="font-medium text-gray-700">{complaint.type || '商品质量问题'}</span>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        className={`px-5 py-3.5 max-w-[85%] rounded-xl transition-all duration-200 ${
          isUser
            ? 'bg-[#FFFFE0] text-black rounded-tr-md border border-gray-300'
            : 'bg-gray-100 text-black rounded-tl-md'
        }`}
      >
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
      </div>
    );
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex h-screen flex-col bg-gray-50">
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200 shadow-sm shrink-0">
        <div className="flex items-center gap-3">
          <Avatar
            icon={<CustomerServiceOutlined />}
            className="w-10 h-10 bg-gray-200 text-gray-600"
          />
          <div>
            <h3 className="font-semibold text-gray-800">智能客服</h3>
            <span className="text-xs text-gray-500">在线服务</span>
          </div>
        </div>
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm ${
          timeLeft <= 30 ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
        }`}>
          <ClockCircleOutlined className="w-4 h-4" />
          <span>{formatTime(timeLeft)}</span>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4 flex flex-col">
        <div className="space-y-4">
          {currentConversation?.messages.map((msg, index) => (
            <div
              key={msg.id}
              className={`flex animate-slide-up ${msg.role === 'user' ? 'justify-end' : 'justify-start'} gap-3`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              {msg.role !== 'user' && (
                <Avatar
                  icon={<CustomerServiceOutlined />}
                  className="w-10 h-10 shrink-0 bg-gray-200 text-gray-600"
                />
              )}
              <div className={msg.role === 'user' ? 'flex items-end' : ''}>
                {renderMessage(msg)}
              </div>
            </div>
          ))}
        </div>

        {isGenerating && (
          <div className="flex justify-start gap-3 mt-4 animate-fade-in">
            <Avatar
              icon={<CustomerServiceOutlined />}
              className="w-10 h-10 shrink-0 bg-gray-200 text-gray-600"
            />
            <div className="bg-gray-100 px-5 py-3 rounded-xl rounded-bl-md">
              <div className="flex items-center gap-2">
                <Spin size="small" className="text-indigo-500" />
                <span className="text-sm text-gray-500">思考中...</span>
              </div>
            </div>
          </div>
        )}

        {isTimeout && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
            <AlertOutlined className="w-5 h-5 text-red-500" />
            <div>
              <p className="font-medium text-red-700">会话已自动结束</p>
              <p className="text-sm text-red-600">超过2分钟未响应，如需帮助请重新开始</p>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} className="flex-1" />
      </div>

      <div className="flex flex-col border-t border-gray-200 bg-white shrink-0">
        <div className="p-4 safe-area-bottom">
          <PureMultimodalInput
            chatId={currentConversation?.id || 'default'}
            messages={currentConversation?.messages || []}
            attachments={attachments}
            setAttachments={setAttachments}
            onSendMessage={handleSendMessage}
            onStopGenerating={handleStop}
            isGenerating={isGenerating}
            canSend={!isAutoEnded}
            selectedVisibilityType="private"
          />
        </div>
      </div>
    </div>
  );
}