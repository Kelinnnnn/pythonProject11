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
  Button,
  DatePicker,
  InputNumber,
  message,
  Tabs,
  Spin,
  Row,
  Col,
} from 'antd';
import {
  SaveOutlined,
  ReloadOutlined,
  DownloadOutlined,
  SearchOutlined,
} from '@ant-design/icons';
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
  const [config, setConfig] = useState<SystemConfig | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [logTypeFilter, setLogTypeFilter] = useState('all');
  const [logLevelFilter, setLogLevelFilter] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(false);
  const [logsLoading, setLogsLoading] = useState(false);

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
        items={[
          {
            key: 'config',
            label: '系统配置',
            children: (
              <Spin spinning={loading}>
                <Row gutter={12}>
                  <Col span={12}>
                    <Card title="API配置">
                      <Form layout="vertical">
                        <Form.Item label="FastAPI服务地址">
                          <Input
                            value={config?.apiUrl}
                            onChange={(e) =>
                              setConfig({ ...config!, apiUrl: e.target.value })
                            }
                            placeholder="http://127.0.0.1:8000"
                          />
                        </Form.Item>
                        <Form.Item label="DeepSeek API Key">
                          <Input.Password
                            value={config?.apiKey}
                            onChange={(e) =>
                              setConfig({ ...config!, apiKey: e.target.value })
                            }
                            placeholder="sk-xxxxx"
                          />
                        </Form.Item>
                        <Button
                          type="primary"
                          icon={<SaveOutlined />}
                          onClick={handleSaveConfig}
                        >
                          保存配置
                        </Button>
                      </Form>
                    </Card>
                  </Col>

                  <Col span={12}>
                    <Card title="业务工具开关">
                      <Space direction="vertical" className="w-full">
                        <div className="flex justify-between items-center">
                          <span>订单Mock服务</span>
                          <Switch
                            checked={config?.mockOrderEnabled}
                            onChange={(checked) =>
                              setConfig({ ...config!, mockOrderEnabled: checked })
                            }
                          />
                        </div>
                        <div className="flex justify-between items-center">
                          <span>物流Mock服务</span>
                          <Switch
                            checked={config?.mockLogisticsEnabled}
                            onChange={(checked) =>
                              setConfig({ ...config!, mockLogisticsEnabled: checked })
                            }
                          />
                        </div>
                        <div className="flex justify-between items-center">
                          <span>投诉Mock服务</span>
                          <Switch
                            checked={config?.mockComplaintEnabled}
                            onChange={(checked) =>
                              setConfig({ ...config!, mockComplaintEnabled: checked })
                            }
                          />
                        </div>
                      </Space>
                    </Card>

                    <Card title="界面设置" className="mt-4">
                      <Space direction="vertical" className="w-full">
                        <div className="flex justify-between items-center">
                          <span>消息留存时长</span>
                          <InputNumber
                            value={config?.retentionDays}
                            onChange={(v) =>
                              setConfig({ ...config!, retentionDays: v || 30 })
                            }
                            min={1}
                            max={365}
                            suffix="天"
                          />
                        </div>
                        <div className="flex justify-between items-center">
                          <span>字体大小</span>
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
                    />
                    <Select
                      value={logTypeFilter}
                      onChange={(v) => {
                        setLogTypeFilter(v);
                        loadLogs();
                      }}
                      options={logTypeOptions}
                      style={{ width: 120 }}
                    />
                    <Select
                      value={logLevelFilter}
                      onChange={(v) => {
                        setLogLevelFilter(v);
                        loadLogs();
                      }}
                      options={logLevelOptions}
                      style={{ width: 100 }}
                    />
                    <RangePicker />
                    <Button icon={<ReloadOutlined />} onClick={loadLogs}>
                      刷新
                    </Button>
                    <Button icon={<DownloadOutlined />} onClick={handleExportLogs}>
                      导出CSV
                    </Button>
                  </Space>
                }
              >
                <Spin spinning={logsLoading}>
                  <Table
                    columns={logColumns}
                    dataSource={filteredLogs}
                    rowKey="id"
                    pagination={{ pageSize: 15 }}
                    size="small"
                  />
                </Spin>
              </Card>
            ),
          },
        ]}
      />
    </div>
  );
}