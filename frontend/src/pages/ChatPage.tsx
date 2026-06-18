import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Card,
  Badge,
  Spin,
  Tag,
  Drawer,
  Avatar,
  Input,
} from 'antd';
import { Button } from '@/components/ui/button';
import { PureMultimodalInput } from '@/components/ui/multimodal-ai-chat-input';
import {
  SearchOutlined,
  CustomerServiceOutlined,
  MessageOutlined,
  PlusOutlined,
  StarOutlined,
  SendOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useChatStore } from '@/store';
import { chatApi } from '@/api';
import { formatRelativeTime, statusMap, typeMap, generateId } from '@/utils';
import type { Message, Conversation } from '@/types';

interface Attachment {
  url: string;
  name: string;
  contentType: string;
  size: number;
}

export default function ChatPage() {
  const {
    conversations,
    currentConversation,
    setCurrentConversation,
    addMessage,
  } = useChatStore();

  const [searchText, setSearchText] = useState('');
  const [showDrawer, setShowDrawer] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isTakeover, setIsTakeover] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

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

  const handleSendMessage = useCallback(async ({ input, attachments }: { input: string; attachments: Attachment[] }) => {
    if (!input.trim() && attachments.length === 0) return;
    if (!currentConversation) return;

    if (isTakeover) {
      const replyMessage: Message = {
        id: generateId(),
        role: 'assistant',
        content: input.trim(),
        timestamp: Date.now(),
      };
      addMessage(currentConversation.id, replyMessage);
    }
  }, [currentConversation, addMessage, isTakeover]);

  const handleTakeover = () => {
    if (!currentConversation) return;
    
    addMessage(currentConversation.id, {
      id: generateId(),
      role: 'system',
      content: '📞 人工客服已接管对话，正在为您转接...',
      timestamp: Date.now(),
    });
    
    setIsTakeover(true);
  };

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
          className="max-w-md rounded-2xl overflow-hidden animate-scale-in"
          bordered={false}
          style={{ 
            boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
          }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-lg">
              <span className="text-lg">📦</span>
            </div>
            <div>
              <h4 className="font-semibold text-gray-800 dark:text-gray-200">订单详情</h4>
              <p className="text-xs text-gray-500">Order Details</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
              <span className="text-sm text-gray-500">订单号</span>
              <span className="font-medium text-indigo-600 dark:text-indigo-400">{order.order_id || 'ORD001'}</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
              <span className="text-sm text-gray-500">状态</span>
              <Tag 
                color={order.status === 'delivered' ? 'green' : order.status === 'shipped' ? 'blue' : 'orange'}
                className="px-3 py-1 rounded-full"
              >
                {order.status === 'delivered' ? '已送达' : order.status === 'shipped' ? '已发货' : '待处理'}
              </Tag>
            </div>
            <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
              <span className="text-sm text-gray-500">金额</span>
              <span className="font-bold text-red-500 text-lg">¥{(order.total_amount || 299).toFixed(2)}</span>
            </div>
            {order.items && (
              <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                <span className="text-sm text-gray-500">商品清单:</span>
                <div className="mt-2 space-y-2">
                  {order.items.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between text-sm p-2 rounded-lg bg-gray-50 dark:bg-gray-800/30">
                      <span className="text-gray-700 dark:text-gray-300">{item.product_name}</span>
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
          className="max-w-md rounded-2xl overflow-hidden animate-scale-in"
          bordered={false}
          style={{ 
            boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
          }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center shadow-lg">
              <span className="text-lg">🚚</span>
            </div>
            <div>
              <h4 className="font-semibold text-gray-800 dark:text-gray-200">物流跟踪</h4>
              <p className="text-xs text-gray-500">Logistics Tracking</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
              <span className="text-sm text-gray-500">运单号</span>
              <span className="font-medium text-orange-600">{logistics.tracking_number || 'SF1234567890'}</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
              <span className="text-sm text-gray-500">快递公司</span>
              <span className="font-medium text-gray-700 dark:text-gray-300">{logistics.carrier || '顺丰速运'}</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
              <span className="text-sm text-gray-500">状态</span>
              <Tag color="blue" className="px-3 py-1 rounded-full">
                {logistics.status || '运输中'}
              </Tag>
            </div>
            <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
              <span className="text-sm text-gray-500">当前位置</span>
              <span className="text-gray-700 dark:text-gray-300">{logistics.location || '上海市浦东新区'}</span>
            </div>
            {logistics.updates && logistics.updates.length > 0 && (
              <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                <span className="text-sm text-gray-500">物流轨迹:</span>
                <div className="mt-3 space-y-3">
                  {logistics.updates.map((update: any, idx: number) => (
                    <div key={idx} className="flex items-start gap-3">
                      <div className="relative">
                        <div className="w-3 h-3 rounded-full bg-blue-500 shadow-md shadow-blue-500/50 mt-1" />
                        {idx < logistics.updates.length - 1 && (
                          <div className="absolute top-4 left-1.5 w-px h-full bg-blue-200" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{update.status}</p>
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
          className="max-w-md rounded-2xl overflow-hidden animate-scale-in"
          bordered={false}
          style={{ 
            boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
          }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-400 to-rose-500 flex items-center justify-center shadow-lg">
              <span className="text-lg">📝</span>
            </div>
            <div>
              <h4 className="font-semibold text-gray-800 dark:text-gray-200">投诉详情</h4>
              <p className="text-xs text-gray-500">Complaint Details</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
              <span className="text-sm text-gray-500">投诉ID</span>
              <span className="font-medium text-red-600">{complaint.complaint_id || 'CMP001'}</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
              <span className="text-sm text-gray-500">类型</span>
              <span className="font-medium text-gray-700 dark:text-gray-300">{complaint.type || '商品质量问题'}</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
              <span className="text-sm text-gray-500">状态</span>
              <Tag 
                color={complaint.status === 'resolved' ? 'green' : complaint.status === 'processing' ? 'orange' : 'gray'}
                className="px-3 py-1 rounded-full"
              >
                {complaint.status === 'resolved' ? '已解决' : complaint.status === 'processing' ? '处理中' : '待处理'}
              </Tag>
            </div>
            <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
              <span className="text-sm text-gray-500">描述:</span>
              <p className="text-sm mt-2 text-gray-700 dark:text-gray-300">{complaint.description || '--'}</p>
            </div>
          </div>
        </Card>
      );
    }

    return (
      <div
        className={`px-5 py-3.5 max-w-[70%] min-w-[60px] rounded-xl transition-all duration-200 inline-block ${
          isUser
            ? 'bg-gray-100 text-black rounded-tl-md'
            : 'bg-[#FFFFE0] text-black rounded-tr-md border border-gray-300'
        }`}
      >
        <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{message.content}</p>
      </div>
    );
  };

  return (
    <div className="flex h-full flex-col lg:flex-row">
      <div className="hidden lg:block w-80 border-r border-gray-100/50 dark:border-gray-800/50 flex flex-col shrink-0 bg-white/70 dark:bg-[#1e293b]/85 backdrop-blur-xl">
        <div className="p-5 border-b border-gray-100/50 dark:border-gray-800/50">
          <div className="flex items-center gap-2 mb-4">
            <StarOutlined className="text-indigo-500" />
            <h2 className="text-lg font-bold gradient-text">客户会话监控</h2>
          </div>
          <div className="relative">
            <SearchOutlined className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="搜索会话..."
              value={searchText}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchText(e.target.value)}
              size="small"
              className="pl-10 rounded-xl bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700/50 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>
        <div className="flex-1 overflow-auto p-3 scrollbar-thin">
          <style>{`
            .cards {
              display: flex;
              flex-direction: column;
              gap: 15px;
            }
            .cards .red { background-color: #f43f5e; }
            .cards .blue { background-color: #3b82f6; }
            .cards .green { background-color: #22c55e; }
            .cards .card {
              display: flex;
              align-items: center;
              justify-content: center;
              flex-direction: column;
              text-align: center;
              height: 100px;
              width: 100%;
              border-radius: 10px;
              color: white;
              cursor: pointer;
              transition: 400ms;
            }
            .cards .card p.tip {
              font-size: 1em;
              font-weight: 700;
            }
            .cards .card p.second-text {
              font-size: .7em;
            }
            .cards .card:hover {
              transform: scale(1.1, 1.1);
            }
            .cards:hover > .card:not(:hover) {
              filter: blur(10px);
              transform: scale(0.9, 0.9);
            }
          `}</style>
          <div className="cards">
            <div className="card red" onClick={() => setFilterStatus('unread')}>
              <p className="tip">未读消息</p>
              <p className="second-text">{filteredConversations.filter(c => c.unreadCount > 0).length} 个会话</p>
            </div>
            <div className="card blue" onClick={() => setFilterStatus('active')}>
              <p className="tip">进行中</p>
              <p className="second-text">{filteredConversations.filter(c => c.status === 'active').length} 个会话</p>
            </div>
            <div className="card green" onClick={() => setFilterStatus('completed')}>
              <p className="tip">已解决</p>
              <p className="second-text">{filteredConversations.filter(c => c.status === 'completed').length} 个会话</p>
            </div>
          </div>

          {filterStatus && (
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between px-2">
                <span className="text-sm font-semibold text-gray-700">
                  {filterStatus === 'unread' && '未读会话'}
                  {filterStatus === 'active' && '进行中会话'}
                  {filterStatus === 'completed' && '已解决会话'}
                </span>
                <Button size="small" onClick={() => setFilterStatus('')}>关闭</Button>
              </div>
              {filteredConversations
                .filter(c => {
                  if (filterStatus === 'unread') return c.unreadCount > 0;
                  return c.status === filterStatus;
                })
                .map(item => (
                  <div
                    key={item.id}
                    onClick={() => {
                      setCurrentConversation(item);
                      setFilterStatus('');
                    }}
                    className={`cursor-pointer p-3 rounded-xl transition-all duration-300 ${
                      currentConversation?.id === item.id
                        ? 'bg-gradient-to-r from-indigo-500/15 to-purple-500/15 border-l-2 border-indigo-500 shadow-md'
                        : 'bg-white/60 dark:bg-gray-800/40 hover:bg-white/80 dark:hover:bg-gray-800/60 border border-gray-100/50 dark:border-gray-700/30'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-gray-800 text-sm truncate">{item.userId}</span>
                      {item.unreadCount > 0 && (
                        <Badge count={item.unreadCount} size="small" className="bg-[#FFFFE0] text-black border border-gray-300" />
                      )}
                    </div>
                    <p className="text-xs text-gray-500 line-clamp-2">
                      {item.messages[item.messages.length - 1]?.content || '暂无消息'}
                    </p>
                  </div>
                ))}
              {filteredConversations.filter(c => {
                if (filterStatus === 'unread') return c.unreadCount > 0;
                return c.status === filterStatus;
              }).length === 0 && (
                <div className="text-center text-sm text-gray-400 py-4">该分类下暂无会话</div>
              )}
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
        <style>{`
          .cards {
            display: flex;
            flex-direction: column;
            gap: 15px;
          }
          .cards .red { background-color: #f43f5e; }
          .cards .blue { background-color: #3b82f6; }
          .cards .green { background-color: #22c55e; }
          .cards .card {
            display: flex;
            align-items: center;
            justify-content: center;
            flex-direction: column;
            text-align: center;
            height: 100px;
            width: 100%;
            border-radius: 10px;
            color: white;
            cursor: pointer;
            transition: 400ms;
          }
          .cards .card p.tip {
            font-size: 1em;
            font-weight: 700;
          }
          .cards .card p.second-text {
            font-size: .7em;
          }
          .cards .card:hover {
            transform: scale(1.1, 1.1);
          }
          .cards:hover > .card:not(:hover) {
            filter: blur(10px);
            transform: scale(0.9, 0.9);
          }
        `}</style>
        <div className="cards mb-4">
          <div className="card red" onClick={() => setFilterStatus('unread')}>
            <p className="tip">未读消息</p>
            <p className="second-text">{filteredConversations.filter(c => c.unreadCount > 0).length} 个会话</p>
          </div>
          <div className="card blue" onClick={() => setFilterStatus('active')}>
            <p className="tip">进行中</p>
            <p className="second-text">{filteredConversations.filter(c => c.status === 'active').length} 个会话</p>
          </div>
          <div className="card green" onClick={() => setFilterStatus('completed')}>
            <p className="tip">已解决</p>
            <p className="second-text">{filteredConversations.filter(c => c.status === 'completed').length} 个会话</p>
          </div>
        </div>

        {filterStatus && (
          <div className="space-y-2">
            <div className="flex items-center justify-between px-2 mb-2">
              <span className="text-sm font-semibold">
                {filterStatus === 'unread' && '未读会话'}
                {filterStatus === 'active' && '进行中会话'}
                {filterStatus === 'completed' && '已解决会话'}
              </span>
              <Button size="small" onClick={() => setFilterStatus('')}>关闭</Button>
            </div>
            {filteredConversations
              .filter(c => {
                if (filterStatus === 'unread') return c.unreadCount > 0;
                return c.status === filterStatus;
              })
              .map(item => (
                <div
                  key={item.id}
                  onClick={() => {
                    setCurrentConversation(item);
                    setShowDrawer(false);
                    setFilterStatus('');
                  }}
                  className={`cursor-pointer p-3 rounded-xl ${
                    currentConversation?.id === item.id ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm truncate">{item.userId}</span>
                    {item.unreadCount > 0 && (
                      <Badge count={item.unreadCount} size="small" className="bg-[#FFFFE0] text-black border border-gray-300" />
                    )}
                  </div>
                  <p className="text-xs text-gray-500 line-clamp-1 mt-1">
                    {item.messages[item.messages.length - 1]?.content || '暂无消息'}
                  </p>
                </div>
              ))}
          </div>
        )}
      </Drawer>

      <div className="flex-1 flex flex-col">
        {currentConversation ? (
          <>
            <div className="flex items-center justify-between px-4 py-3 bg-white/80 dark:bg-[#1e293b]/80 border-b border-gray-200/50 dark:border-gray-700/50 shadow-sm shrink-0 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <Button
                  type="text"
                  icon={<MessageOutlined />}
                  onClick={() => setShowDrawer(true)}
                  className="lg:hidden !p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl"
                />
                <Badge count={currentConversation.unreadCount} className="bg-[#FFFFE0] text-black border-2 border-gray-300">
                  <Avatar
                    icon={<CustomerServiceOutlined />}
                    className="w-9 h-9 bg-gray-200 text-gray-600 shadow-md"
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

            <div className="flex-1 overflow-auto p-6 scrollbar-thin flex flex-col">
              <div className="flex justify-end mb-4">
                <Button
                  type="primary"
                  icon={<UserOutlined />}
                  className={`rounded-xl border-2 border-gray-300 ${isTakeover ? 'bg-green-500 text-white hover:bg-green-600' : 'bg-[#FFFFE0] text-black hover:bg-[#FFFACD]'}`}
                  onClick={() => isTakeover ? setIsTakeover(false) : handleTakeover()}
                >
                  {isTakeover ? '结束接管' : '人工接管'}
                </Button>
              </div>
              <div className="space-y-6">
                {currentConversation.messages.map((msg, index) => (
                  <div
                    key={msg.id}
                    className={`flex animate-slide-up ${msg.role === 'assistant' ? 'justify-end' : 'justify-start'} gap-4`}
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    {msg.role === 'user' && (
                      <Avatar
                        icon={<UserOutlined />}
                        className="w-12 h-12 shrink-0 bg-blue-200 text-blue-600 shadow-md"
                      />
                    )}
                    {msg.role === 'assistant' && (
                      <Avatar
                        icon={<CustomerServiceOutlined />}
                        className="w-12 h-12 shrink-0 bg-gray-200 text-gray-600 shadow-md"
                      />
                    )}
                    {msg.role === 'system' && (
                      <Avatar
                        icon={<MessageOutlined />}
                        className="w-12 h-12 shrink-0 bg-yellow-200 text-yellow-600 shadow-md"
                      />
                    )}
                    <div className={msg.role === 'assistant' ? 'flex items-end' : ''}>
                      {renderMessage(msg)}
                    </div>
                  </div>
                ))}
              </div>

              

              <div ref={messagesEndRef} className="flex-1" />
            </div>

            {isTakeover && (
              <div className="flex flex-col border-t border-gray-200/50 bg-white/80 shrink-0">
                <div className="p-4 safe-area-bottom">
                  <PureMultimodalInput
                    chatId={currentConversation?.id || 'default'}
                    messages={currentConversation?.messages || []}
                    attachments={attachments}
                    setAttachments={setAttachments}
                    onSendMessage={handleSendMessage}
                    canSend={true}
                    selectedVisibilityType="private"
                  />
                </div>
              </div>
            )}
            </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center mb-6 animate-float shadow-xl">
              <CustomerServiceOutlined className="text-4xl text-gray-600" />
            </div>
            <h3 className="text-2xl font-bold gradient-text mb-2">客服监控中心</h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-md mb-6">
              选择一个客户会话进行查看。
              <br />
              客户发起的对话将自动同步到此列表。
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
