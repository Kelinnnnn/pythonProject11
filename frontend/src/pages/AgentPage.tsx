import { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Table,
  Button,
  Drawer,
  Timeline,
  Tag,
  Space,
  Select,
  DatePicker,
  Statistic,
  Spin,
} from 'antd';
import {
  LineChartOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import {
  LineChart,
  Line,
  ResponsiveContainer,
} from 'recharts';
import { agentApi } from '@/api';
import { statusMap, copyToClipboard } from '@/utils';
import type { AgentTask, KPIData } from '@/types';

const { RangePicker } = DatePicker;

// KPI趋势数据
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
      <Row gutter={12} className="mb-4">
        <Col span={4}>
          <Card>
            <Statistic
              title="总会话量"
              value={kpiData?.totalConversations || 0}
              prefix={<LineChartOutlined />}
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic
              title="工具成功率"
              value={kpiData?.toolSuccessRate || 0}
              suffix="%"
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic
              title="RAG命中率"
              value={kpiData?.ragHitRate || 0}
              suffix="%"
              valueStyle={{ color: '#1677ff' }}
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic
              title="模型准确率"
              value={kpiData?.modelAccuracy || 0}
              suffix="%"
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic
              title="异常会话"
              value={kpiData?.errorConversations || 0}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <div className="h-16">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={kpiTrendData}>
                  <Line
                    type="monotone"
                    dataKey="rate"
                    stroke="#1677ff"
                    strokeWidth={2}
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
            />
            <RangePicker />
            <Button icon={<ReloadOutlined />} onClick={loadTasks}>
              刷新
            </Button>
          </Space>
        }
      >
        <Spin spinning={loading}>
          <Table
            columns={columns}
            dataSource={filteredTasks}
            rowKey="id"
            pagination={{ pageSize: 10 }}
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
          <div>
            <Card size="small" className="mb-4">
              <p>
                <strong>任务ID：</strong>
                {selectedTask.id}
              </p>
              <p>
                <strong>用户问题：</strong>
                {selectedTask.userQuestion}
              </p>
              <p>
                <strong>执行耗时：</strong>
                {selectedTask.executionTime}ms
              </p>
              <p>
                <strong>状态：</strong>
                <Tag color={statusMap[selectedTask.status]?.color}>
                  {statusMap[selectedTask.status]?.text}
                </Tag>
              </p>
            </Card>

            <h4 className="mb-4 font-semibold">ReAct执行步骤</h4>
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
                    <div className="agent-step-header">
                      <span>{step.name}</span>
                      <Tag>{step.duration}ms</Tag>
                      {step.status === 'success' && (
                        <CheckCircleOutlined className="text-green-500" />
                      )}
                      {step.status === 'failed' && (
                        <CloseCircleOutlined className="text-red-500" />
                      )}
                    </div>
                    <div className="agent-step-content">
                      <p>
                        <strong>入参：</strong>
                        <pre>{JSON.stringify(step.input, null, 2)}</pre>
                      </p>
                      <p>
                        <strong>出参：</strong>
                        <pre>{JSON.stringify(step.output, null, 2)}</pre>
                      </p>
                      {step.error && (
                        <p className="text-red-500">
                          <strong>错误：</strong>
                          {step.error}
                        </p>
                      )}
                    </div>
                  </div>
                ),
              }))}
            />

            <Button
              onClick={() =>
                copyToClipboard(JSON.stringify(selectedTask, null, 2))
              }
            >
              复制完整日志
            </Button>
          </div>
        )}
      </Drawer>
    </div>
  );
}