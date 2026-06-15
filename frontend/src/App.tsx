import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, App as AntApp } from 'antd';
import MainLayout from './components/MainLayout';
import ChatPage from './pages/ChatPage';
import AgentPage from './pages/AgentPage';
import RAGPage from './pages/RAGPage';
import ModelPage from './pages/ModelPage';
import SystemPage from './pages/SystemPage';

function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#1677ff',
          borderRadius: 8,
        },
      }}
    >
      <AntApp>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<MainLayout />}>
              <Route index element={<Navigate to="/chat" replace />} />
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