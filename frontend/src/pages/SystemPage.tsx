import { useState, useEffect } from 'react';
import {
  Card,
  Form,
  Input,
  Switch,
  Select,
  Table,
  Tag,
  Space,
  DatePicker,
  InputNumber,
  message,
  Tabs,
  Spin,
  Row,
  Col,
} from 'antd';
import { Button } from '@/components/ui/button';
import {
  SaveOutlined,
  ReloadOutlined,
  DownloadOutlined,
  SearchOutlined,
  LogoutOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { systemApi } from '@/api';
import type { LogEntry, SystemConfig } from '@/types';

const { RangePicker } = DatePicker;

const logTypeOptions = [
  { value: 'all', label: '全部' },
  { value: 'chat', label: '对话日志' },
  { value: 'tool', label: '工具日志' },
  { value: 'model', label: '模型日志' },
  { value: 'error', label: '异常日志' },
  { value: 'rag', label: 'RAG日志' },
  { value: 'system', label: '系统日志' },
];

const logLevelOptions = [
  { value: 'all', label: '全部' },
  { value: 'info', label: '信息' },
  { value: 'warning', label: '警告' },
  { value: 'error', label: '错误' },
];

export default function SystemPage() {
  const navigate = useNavigate();
  const [config, setConfig] = useState<SystemConfig | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [logTypeFilter, setLogTypeFilter] = useState('all');
  const [logLevelFilter, setLogLevelFilter] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(false);
  const [logsLoading, setLogsLoading] = useState(false);

  const handleLogout = () => {
    navigate('/');
  };

  // 加载配置和日志
  useEffect(() => {
    loadConfig();
    loadLogs();
  }, []);

  const loadConfig = async () => {
    setLoading(true);
    try {
      const res = await systemApi.getConfig();
      if (res.data?.success) {
        setConfig(res.data.data);
      }
    } catch (error) {
      console.error('加载配置失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadLogs = async () => {
    setLogsLoading(true);
    try {
      const params: any = { limit: 100 };
      if (logTypeFilter !== 'all') params.type = logTypeFilter;
      if (logLevelFilter !== 'all') params.level = logLevelFilter;
      
      const res = await systemApi.getLogs(params);
      if (res.data?.success) {
        setLogs(res.data.data || []);
      }
    } catch (error) {
      console.error('加载日志失败:', error);
    } finally {
      setLogsLoading(false);
    }
  };

  // 保存配置
  const handleSaveConfig = async () => {
    try {
      await systemApi.updateConfig({
        api_url: config?.apiUrl,
        api_key: config?.apiKey,
        mock_order_enabled: config?.mockOrderEnabled,
        mock_logistics_enabled: config?.mockLogisticsEnabled,
        mock_complaint_enabled: config?.mockComplaintEnabled,
      });
      message.success('配置已保存');
    } catch (error) {
      console.error('保存配置失败:', error);
    }
  };

  // 导出日志
  const handleExportLogs = () => {
    const csvContent = [
      ['ID', '类型', '级别', '消息', '时间'].join(','),
      ...logs.map((log) =>
        [log.id, log.type, log.level, log.message, log.timestamp].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `logs_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    message.success('日志已导出');
  };

  // 筛选日志
  const filteredLogs = logs.filter((log) => {
    if (searchText && !log.message.includes(searchText)) return false;
    return true;
  });

  const logColumns = [
    {
      title: '时间',
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 180,
      render: (time: string) => time ? time.replace('T', ' ').slice(0, 19) : '-',
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type: string) => {
        const colors: Record<string, string> = {
          chat: 'blue',
          tool: 'green',
          model: 'purple',
          error: 'red',
          rag: 'orange',
          system: 'cyan',
        };
        return <Tag color={colors[type] || 'default'}>{type}</Tag>;
      },
    },
    {
      title: '级别',
      dataIndex: 'level',
      key: 'level',
      width: 80,
      render: (level: string) => {
        const colors: Record<string, string> = {
          info: 'blue',
          warning: 'orange',
          error: 'red',
        };
        return <Tag color={colors[level] || 'default'}>{level}</Tag>;
      },
    },
    {
      title: '消息',
      dataIndex: 'message',
      key: 'message',
      ellipsis: true,
    },
  ];

  return (
    <div className="p-4 h-full overflow-auto">
      <Tabs
        defaultActiveKey="config"
        items={[
          {
            key: 'config',
            label: '系统配置',
            children: (
              <Spin spinning={loading}>
                <Row gutter={12} className="mt-4">
                  <Col span={12}>
                    <Card title="API配置" className="rounded-2xl border-gray-100 shadow-lg">
                      <Form layout="vertical">
                        <Form.Item label="FastAPI服务地址">
                          <Input
                            value={config?.apiUrl}
                            onChange={(e) =>
                              setConfig({ ...config!, apiUrl: e.target.value })
                            }
                            placeholder="http://127.0.0.1:8000"
                            className="rounded-xl"
                          />
                        </Form.Item>
                        <Form.Item label="DeepSeek API Key">
                          <Input.Password
                            value={config?.apiKey}
                            onChange={(e) =>
                              setConfig({ ...config!, apiKey: e.target.value })
                            }
                            placeholder="sk-xxxxx"
                            className="rounded-xl"
                          />
                        </Form.Item>
                        <Button
                          type="primary"
                          icon={<SaveOutlined />}
                          onClick={handleSaveConfig}
                          className="rounded-xl btn-glow"
                        >
                          保存配置
                        </Button>
                      </Form>
                    </Card>
                  </Col>

                  <Col span={12}>
                    <Card title="业务工具开关" className="rounded-2xl border-gray-100 shadow-lg">
                      <Space direction="vertical" className="w-full">
                        <div className="flex justify-between items-center py-3 border-b border-gray-100">
                          <span className="text-gray-700">订单Mock服务</span>
                          <Switch
                            checked={config?.mockOrderEnabled}
                            onChange={(checked) =>
                              setConfig({ ...config!, mockOrderEnabled: checked })
                            }
                          />
                        </div>
                        <div className="flex justify-between items-center py-3 border-b border-gray-100">
                          <span className="text-gray-700">物流Mock服务</span>
                          <Switch
                            checked={config?.mockLogisticsEnabled}
                            onChange={(checked) =>
                              setConfig({ ...config!, mockLogisticsEnabled: checked })
                            }
                          />
                        </div>
                        <div className="flex justify-between items-center py-3">
                          <span className="text-gray-700">投诉Mock服务</span>
                          <Switch
                            checked={config?.mockComplaintEnabled}
                            onChange={(checked) =>
                              setConfig({ ...config!, mockComplaintEnabled: checked })
                            }
                          />
                        </div>
                      </Space>
                    </Card>

                    <Card title="界面设置" className="mt-4 rounded-2xl border-gray-100 shadow-lg">
                      <Space direction="vertical" className="w-full">
                        <div className="flex justify-between items-center py-3 border-b border-gray-100">
                          <span className="text-gray-700">消息留存时长</span>
                          <InputNumber
                            value={config?.retentionDays}
                            onChange={(v) =>
                              setConfig({ ...config!, retentionDays: v || 30 })
                            }
                            min={1}
                            max={365}
                            suffix="天"
                            className="rounded-xl"
                          />
                        </div>
                        <div className="flex justify-between items-center py-3">
                          <span className="text-gray-700">字体大小</span>
                          <Select
                            value={config?.fontSize}
                            onChange={(v) =>
                              setConfig({ ...config!, fontSize: v })
                            }
                            options={[
                              { value: 'small', label: '小' },
                              { value: 'medium', label: '中' },
                              { value: 'large', label: '大' },
                            ]}
                            style={{ width: 120 }}
                            className="rounded-xl"
                          />
                        </div>
                      </Space>
                    </Card>
                  </Col>
                </Row>
              </Spin>
            ),
          },
          {
            key: 'logs',
            label: '系统日志',
            children: (
              <Card
                extra={
                  <Space>
                    <Input
                      prefix={<SearchOutlined />}
                      placeholder="搜索日志..."
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      style={{ width: 200 }}
                      className="rounded-xl"
                    />
                    <Select
                      value={logTypeFilter}
                      onChange={(v) => {
                        setLogTypeFilter(v);
                        loadLogs();
                      }}
                      options={logTypeOptions}
                      style={{ width: 120 }}
                      className="rounded-xl"
                    />
                    <Select
                      value={logLevelFilter}
                      onChange={(v) => {
                        setLogLevelFilter(v);
                        loadLogs();
                      }}
                      options={logLevelOptions}
                      style={{ width: 100 }}
                      className="rounded-xl"
                    />
                    <RangePicker />
                    <Button icon={<ReloadOutlined />} onClick={loadLogs} className="rounded-xl">
                      刷新
                    </Button>
                    <Button icon={<DownloadOutlined />} onClick={handleExportLogs} className="rounded-xl btn-glow">
                      导出CSV
                    </Button>
                  </Space>
                }
                className="mt-4 rounded-2xl border-gray-100 shadow-lg"
              >
                <Spin spinning={logsLoading}>
                  <Table
                    columns={logColumns}
                    dataSource={filteredLogs}
                    rowKey="id"
                    pagination={{ pageSize: 15 }}
                    size="small"
                    className="rounded-xl"
                  />
                </Spin>
              </Card>
            ),
          },
          {
            key: 'account',
            label: '账号设置',
            children: (
              <Card className="mt-4 rounded-2xl border-gray-100 shadow-lg">
                <div className="max-w-md mx-auto">
                  <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                      <UserOutlined className="h-10 w-10 text-gray-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800">商家管理员</h3>
                    <p className="text-gray-500 mt-1">admin@example.com</p>
                  </div>
                  
                  <div className="space-y-4">
                    <Card className="border-gray-100 rounded-xl">
                      <div className="flex items-center justify-between py-2">
                        <div>
                          <p className="font-medium text-gray-700">账号状态</p>
                          <p className="text-sm text-gray-500">已登录</p>
                        </div>
                        <Tag color="green">在线</Tag>
                      </div>
                    </Card>
                    
                    <Card className="border-gray-100 rounded-xl">
                      <div className="flex items-center justify-between py-2">
                        <div>
                          <p className="font-medium text-gray-700">角色权限</p>
                          <p className="text-sm text-gray-500">管理员权限</p>
                        </div>
                        <Tag color="blue">管理员</Tag>
                      </div>
                    </Card>
                    
                    <Card className="border-gray-100 rounded-xl">
                      <div className="flex items-center justify-between py-2">
                        <div>
                          <p className="font-medium text-gray-700">登录时间</p>
                          <p className="text-sm text-gray-500">2024-01-15 10:30:00</p>
                        </div>
                      </div>
                    </Card>
                  </div>
                  
                  <div className="mt-8">
                    <Button
                      type="primary"
                      danger
                      block
                      icon={<LogoutOutlined />}
                      onClick={handleLogout}
                      className="rounded-xl h-12 text-base"
                    >
                      退出登录
                    </Button>
                  </div>
                  
                  <p className="text-center text-gray-400 text-sm mt-4">
                    退出登录后将返回首页
                  </p>
                </div>
              </Card>
            ),
          },
        ]}
        className="rounded-xl"
      />
    </div>
  );
}