import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, theme, Button } from 'antd';
import {
  MessageOutlined,
  RobotOutlined,
  DatabaseOutlined,
  ExperimentOutlined,
  SettingOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  StarOutlined,
} from '@ant-design/icons';
import { useSystemStore } from '@/store';

const { Sider, Content } = Layout;

const menuItems = [
  { key: '/chat', icon: <MessageOutlined />, label: '客服对话', description: '实时对话工作台' } as const,
  { key: '/agent', icon: <RobotOutlined />, label: 'Agent监控', description: '任务链路追踪' } as const,
  { key: '/rag', icon: <DatabaseOutlined />, label: 'RAG知识库', description: '问答与文档管理' } as const,
  { key: '/model', icon: <ExperimentOutlined />, label: 'LoRA微调', description: '模型训练与推理' } as const,
  { key: '/system', icon: <SettingOutlined />, label: '系统配置', description: '全局设置与日志' } as const,
];

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { config, setConfig } = useSystemStore();
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth < 768) {
        setCollapsed(true);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const toggleTheme = () => {
    const newTheme = config.theme === 'light' ? 'dark' : 'light';
    setConfig({ theme: newTheme });
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  const currentItem = menuItems.find(item => item.key === location.pathname);

  return (
    <Layout className="min-h-screen flex flex-col">
      {isMobile && (
        <div className="h-14 flex items-center justify-between px-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-[#0f172a] sticky top-0 z-50 shadow-sm">
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined className="text-lg" /> : <MenuFoldOutlined className="text-lg" />}
            onClick={toggleSidebar}
            className="!p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          />
          <div className="flex items-center gap-2">
            <StarOutlined className="text-indigo-500" />
            <span className="text-lg font-bold bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
              智能客服
            </span>
          </div>
          <Button
            onClick={toggleTheme}
            className="!p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <span className="text-lg">{config.theme === 'light' ? '🌙' : '☀️'}</span>
          </Button>
        </div>
      )}

      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        className={`!bg-white dark:!bg-[#1e293b] transition-all duration-300 ease-out ${
          isMobile ? 'fixed top-14 left-0 z-40 h-[calc(100vh-56px)] shadow-xl' : ''
        }`}
        width={isMobile ? 260 : 280}
        collapsedWidth={isMobile ? 0 : 72}
      >
        <div className="h-16 flex items-center justify-center border-b border-gray-200 dark:border-gray-700 px-4">
          {!collapsed ? (
            <div className="flex items-center gap-3 w-full">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-lg">
                <StarOutlined className="text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
                  智能客服
                </h1>
                <p className="text-xs text-gray-400 dark:text-gray-500">AI Agent System</p>
              </div>
            </div>
          ) : (
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-lg animate-gradient">
              <StarOutlined className="text-white" />
            </div>
          )}
        </div>

        <Menu
          theme={config.theme === 'light' ? 'light' : 'dark'}
          mode="inline"
          selectedKeys={[location.pathname]}
          className={`border-r-0 py-3 ${collapsed ? 'text-center' : ''}`}
          style={{
            background: 'transparent',
          }}
          items={menuItems.map((item) => ({
            key: item.key,
            icon: <span className="text-lg">{item.icon}</span>,
            label: collapsed ? (
              <span className="sr-only">{item.label}</span>
            ) : (
              <div className="flex flex-col items-start gap-0.5">
                <span className="font-medium text-gray-700 dark:text-gray-200 text-sm">{item.label}</span>
                <span className="text-xs text-gray-400">{item.description}</span>
              </div>
            ),
            onClick: () => {
              navigate(item.key);
              if (isMobile) setCollapsed(true);
            },
            className: 'my-1.5 mx-2 h-auto min-h-[52px] flex items-center px-3 rounded-xl transition-all duration-200 hover:bg-indigo-50 dark:hover:bg-indigo-900/30',
          }))}
        />

        {!collapsed && (
          <div className="absolute bottom-4 left-4 right-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/30 dark:to-purple-900/30 border border-indigo-100 dark:border-indigo-800">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs font-medium text-gray-600 dark:text-gray-300">系统状态</span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">所有服务运行正常</p>
            </div>
          </div>
        )}
      </Sider>

      <Layout className="flex-1">
        {!isMobile && (
          <div className="h-16 flex items-center justify-between px-6 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1e293b] sticky top-0 z-10 shadow-sm">
            <div className="flex items-center gap-4">
              <Button
                type="text"
                icon={collapsed ? <MenuUnfoldOutlined className="text-gray-500" /> : <MenuFoldOutlined className="text-gray-500" />}
                onClick={toggleSidebar}
                className="!p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              />
              <div>
                <h1 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                  {currentItem?.label || '智能客服'}
                </h1>
                <p className="text-xs text-gray-500">{currentItem?.description}</p>
              </div>
            </div>
            <Button
              onClick={toggleTheme}
              className="px-4 py-2 rounded-xl font-medium transition-all duration-200 hover:shadow-md btn-glow"
              style={{
                background: config.theme === 'light' 
                  ? 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)' 
                  : 'linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%)',
                color: config.theme === 'light' ? '#ffffff' : '#0f172a',
              }}
            >
              {config.theme === 'light' ? '🌙 暗色模式' : '☀️ 亮色模式'}
            </Button>
          </div>
        )}

        <Content
          className={`flex-1 transition-all duration-300 ${isMobile ? 'p-2' : 'm-4 p-4'} bg-gradient-to-br from-gray-50 to-gray-100 dark:from-[#0f172a] dark:to-[#1e293b]`}
        >
          <div
            className="h-full bg-white dark:bg-[#1e293b] rounded-xl shadow-md animate-fade-in"
            style={{
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
            }}
          >
            <Outlet />
          </div>
        </Content>
      </Layout>

      {isMobile && !collapsed && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 animate-fade-in"
          onClick={() => setCollapsed(true)}
        />
      )}
    </Layout>
  );
}
