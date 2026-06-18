import { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Table,
  Drawer,
  Timeline,
  Tag,
  Space,
  Select,
  DatePicker,
  Spin,
} from 'antd';
import { Button } from '@/components/ui/button';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  ReloadOutlined,
  ArrowUpOutlined,
  TagOutlined,
  ApiOutlined,
  InfoCircleOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import {
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { agentApi } from '@/api';
import { statusMap, copyToClipboard } from '@/utils';
import type { AgentTask, KPIData } from '@/types';

const { RangePicker } = DatePicker;

const kpiTrendData = [
  { date: '1月', rate: 92 },
  { date: '2月', rate: 94 },
  { date: '3月', rate: 93 },
  { date: '4月', rate: 95 },
  { date: '5月', rate: 94.5 },
  { date: '6月', rate: 94.5 },
];

export default function AgentPage() {
  const [tasks, setTasks] = useState<AgentTask[]>([]);
  const [kpiData, setKpiData] = useState<KPIData | null>(null);
  const [selectedTask, setSelectedTask] = useState<AgentTask | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(false);

  // 加载任务列表
  useEffect(() => {
    loadTasks();
    loadKPI();
  }, []);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const res = await agentApi.getTasks();
      if (res.data?.success) {
        setTasks(res.data.data || []);
      }
    } catch (error) {
      console.error('加载任务失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadKPI = async () => {
    try {
      const res = await agentApi.getKPI();
      if (res.data?.success) {
        setKpiData(res.data.data);
      }
    } catch (error) {
      console.error('加载KPI失败:', error);
    }
  };

  const filteredTasks = tasks.filter(
    (t) => statusFilter === 'all' || t.status === statusFilter
  );

  const columns = [
    {
      title: '任务ID',
      dataIndex: 'id',
      key: 'id',
      width: 120,
      ellipsis: true,
    },
    {
      title: '用户问题',
      dataIndex: 'user_question',
      key: 'user_question',
      ellipsis: true,
    },
    {
      title: '执行耗时',
      dataIndex: 'execution_time',
      key: 'execution_time',
      width: 100,
      render: (time: number) => `${time}ms`,
    },
    {
      title: '调用工具',
      dataIndex: 'tools',
      key: 'tools',
      render: (tools: string[]) => (
        <Space wrap>
          {tools?.map((t) => <Tag key={t}>{t}</Tag>)}
        </Space>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={statusMap[status]?.color}>{statusMap[status]?.text}</Tag>
      ),
    },
    {
      title: '时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (time: string) => time ? time.replace('T', ' ').slice(0, 19) : '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_: any, record: AgentTask) => (
        <Button type="link" onClick={() => setSelectedTask(record)}>
          详情
        </Button>
      ),
    },
  ];

  return (
    <div className="p-4 h-full overflow-auto">
      {/* KPI统计卡片 */}
      <Row gutter={12} className="mb-6">
        <Col span={4}>
          <Card className="h-full card-hover border-gray-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <BarChartOutlined className="text-white" />
              </div>
              <div>
                <p className="text-xs text-gray-500">总会话量</p>
                <p className="text-2xl font-bold text-gray-800">
                  {kpiData?.totalConversations || 0}
                </p>
              </div>
            </div>
          </Card>
        </Col>
        <Col span={4}>
          <Card className="h-full card-hover border-gray-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-green-500/30">
                <CheckCircleOutlined className="text-white" />
              </div>
              <div>
                <p className="text-xs text-gray-500">工具成功率</p>
                <p className="text-2xl font-bold text-green-600">
                  {kpiData?.toolSuccessRate || 0}%
                </p>
              </div>
            </div>
          </Card>
        </Col>
        <Col span={4}>
          <Card className="h-full card-hover border-gray-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
                <TagOutlined className="text-white" />
              </div>
              <div>
                <p className="text-xs text-gray-500">RAG命中率</p>
                <p className="text-2xl font-bold text-blue-600">
                  {kpiData?.ragHitRate || 0}%
                </p>
              </div>
            </div>
          </Card>
        </Col>
        <Col span={4}>
          <Card className="h-full card-hover border-gray-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/30">
                <ApiOutlined className="text-white" />
              </div>
              <div>
                <p className="text-xs text-gray-500">模型准确率</p>
                <p className="text-2xl font-bold text-purple-600">
                  {kpiData?.modelAccuracy || 0}%
                </p>
              </div>
            </div>
          </Card>
        </Col>
        <Col span={4}>
          <Card className="h-full card-hover border-gray-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-rose-500 flex items-center justify-center shadow-lg shadow-red-500/30">
                <InfoCircleOutlined className="text-white" />
              </div>
              <div>
                <p className="text-xs text-gray-500">异常会话</p>
                <p className="text-2xl font-bold text-red-600">
                  {kpiData?.errorConversations || 0}
                </p>
              </div>
            </div>
          </Card>
        </Col>
        <Col span={4}>
          <Card className="h-full card-hover border-gray-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
                <ArrowUpOutlined className="text-white" />
              </div>
              <div>
                <p className="text-xs text-gray-500">趋势</p>
              </div>
            </div>
            <div className="h-16">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={kpiTrendData}>
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                  <YAxis hide />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="rate"
                    stroke="#6366f1"
                    strokeWidth={2}
                    dot={{ fill: '#6366f1', strokeWidth: 2 }}
                    activeDot={{ fill: '#6366f1', strokeWidth: 3, r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>
      </Row>

      {/* 筛选和表格 */}
      <Card
        title="Agent任务列表"
        extra={
          <Space>
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: 'all', label: '全部' },
                { value: 'success', label: '成功' },
                { value: 'failed', label: '失败' },
                { value: 'running', label: '执行中' },
              ]}
              style={{ width: 120 }}
              className="rounded-xl"
            />
            <RangePicker />
            <Button icon={<ReloadOutlined />} onClick={loadTasks} className="rounded-xl btn-glow">
              刷新
            </Button>
          </Space>
        }
        className="rounded-2xl border-gray-100 shadow-lg"
      >
        <Spin spinning={loading}>
          <Table
            columns={columns}
            dataSource={filteredTasks}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            className="rounded-xl"
            style={{
              background: 'transparent',
            }}
          />
        </Spin>
      </Card>

      {/* 详情抽屉 */}
      <Drawer
        title="任务详情"
        placement="right"
        width={600}
        open={!!selectedTask}
        onClose={() => setSelectedTask(null)}
      >
        {selectedTask && (
          <div className="space-y-4">
            <Card size="small" className="rounded-xl border-gray-100 shadow-md">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">任务ID</span>
                  <span className="font-mono font-medium text-indigo-600">{selectedTask.id}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">用户问题</span>
                  <span className="font-medium text-gray-800">{selectedTask.userQuestion}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">执行耗时</span>
                  <span className="font-medium text-gray-800">{selectedTask.executionTime}ms</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">状态</span>
                  <Tag color={statusMap[selectedTask.status]?.color} className="rounded-full px-3 py-1">
                    {statusMap[selectedTask.status]?.text}
                  </Tag>
                </div>
              </div>
            </Card>

            <div>
              <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <BarChartOutlined className="text-indigo-500" />
                ReAct执行步骤
              </h4>
              <Timeline
                items={selectedTask.steps?.map((step) => ({
                  color:
                    step.status === 'success'
                      ? 'green'
                      : step.status === 'failed'
                      ? 'red'
                      : 'blue',
                  children: (
                    <div className="agent-step">
                      <div className="agent-step-header flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-800">{step.name}</span>
                        <div className="flex items-center gap-2">
                          <Tag color="gray" className="rounded-full">{step.duration}ms</Tag>
                          {step.status === 'success' && (
                            <CheckCircleOutlined className="text-green-500" />
                          )}
                          {step.status === 'failed' && (
                            <CloseCircleOutlined className="text-red-500" />
                          )}
                        </div>
                      </div>
                      <div className="agent-step-content bg-gray-50 rounded-xl p-3">
                        <div className="mb-2">
                          <span className="text-xs text-gray-500 font-medium">入参</span>
                          <pre className="mt-1 text-xs text-gray-600 bg-white p-2 rounded-lg overflow-auto max-h-32">
                            {JSON.stringify(step.input, null, 2)}
                          </pre>
                        </div>
                        <div>
                          <span className="text-xs text-gray-500 font-medium">出参</span>
                          <pre className="mt-1 text-xs text-gray-600 bg-white p-2 rounded-lg overflow-auto max-h-32">
                            {JSON.stringify(step.output, null, 2)}
                          </pre>
                        </div>
                        {step.error && (
                          <div className="mt-2 p-2 bg-red-50 rounded-lg">
                            <span className="text-xs text-red-500 font-medium">错误：{step.error}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ),
                }))}
              />
            </div>

            <Button
              onClick={() =>
                copyToClipboard(JSON.stringify(selectedTask, null, 2))
              }
              className="w-full rounded-xl btn-glow"
            >
              复制完整日志
            </Button>
          </div>
        )}
      </Drawer>
    </div>
  );
}