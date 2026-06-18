import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, App as AntApp, theme } from 'antd';
import MainLayout from './components/MainLayout';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import CustomerChatPage from './pages/CustomerChatPage';
import ChatPage from './pages/ChatPage';
import AgentPage from './pages/AgentPage';
import RAGPage from './pages/RAGPage';
import ModelPage from './pages/ModelPage';
import SystemPage from './pages/SystemPage';

function App() {
  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: '#6366f1',
          colorSuccess: '#10b981',
          colorWarning: '#f59e0b',
          colorError: '#ef4444',
          colorInfo: '#3b82f6',
          
          borderRadius: 12,
          
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          
          colorBgBase: '#ffffff',
          colorBgContainer: '#ffffff',
          
          colorText: '#0f172a',
          colorTextSecondary: '#475569',
          colorTextPlaceholder: '#94a3b8',
          
          colorBorder: '#e2e8f0',
          
          fontSize: 14,
        },
      }}
    >
      <AntApp>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="/home" element={<HomePage />} />
            <Route path="/customer" element={<CustomerChatPage />} />
            <Route path="/merchant" element={<MainLayout />}>
              <Route index element={<Navigate to="/merchant/chat" replace />} />
              <Route path="chat" element={<ChatPage />} />
              <Route path="agent" element={<AgentPage />} />
              <Route path="rag" element={<RAGPage />} />
              <Route path="model" element={<ModelPage />} />
              <Route path="system" element={<SystemPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AntApp>
    </ConfigProvider>
  );
}

export default App;