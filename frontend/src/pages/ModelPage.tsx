import { useState, useRef, useEffect } from 'react';
import {
  Card,
  Form,
  Input,
  InputNumber,
  Select,
  Progress,
  Space,
  Row,
  Col,
} from 'antd';
import { Button } from '@/components/ui/button';
import {
  PlayCircleOutlined,
  StopOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useModelStore } from '@/store';

// 模拟损失曲线数据
const lossData = [
  { epoch: 1, loss: 0.542 },
  { epoch: 2, loss: 0.421 },
  { epoch: 3, loss: 0.321 },
  { epoch: 4, loss: 0.256 },
  { epoch: 5, loss: 0.198 },
  { epoch: 6, loss: 0.165 },
  { epoch: 7, loss: 0.142 },
  { epoch: 8, loss: 0.128 },
  { epoch: 9, loss: 0.119 },
  { epoch: 10, loss: 0.112 },
];

const modelOptions = [
  { value: 'Qwen-0.5B', label: 'Qwen-0.5B (最快)' },
  { value: 'Qwen-1.8B', label: 'Qwen-1.8B (推荐)' },
  { value: 'Qwen-7B', label: 'Qwen-7B (最准)' },
];

export default function ModelPage() {
  const { config, isTraining, trainingLogs, setConfig, setTraining, addLog } =
    useModelStore();

  const [testQuestion, setTestQuestion] = useState('');
  const [baseAnswer, setBaseAnswer] = useState('');
  const [loraAnswer, setLoraAnswer] = useState('');
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const logsEndRef = useRef<HTMLDivElement>(null);

  // 自动滚动日志
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [trainingLogs]);

  // 开始训练
  const handleStartTraining = () => {
    setTraining(true);
    addLog(`[INFO] ${new Date().toLocaleString()} - 开始训练...`);

    // 模拟训练过程
    let epoch = 1;
    const interval = setInterval(() => {
      if (epoch <= config.epochs) {
        const loss = (0.6 - epoch * 0.05).toFixed(3);
        addLog(
          `[INFO] ${new Date().toLocaleString()} - Epoch ${epoch}/${config.epochs} 完成, Loss: ${loss}`
        );
        epoch++;
      } else {
        clearInterval(interval);
        setTraining(false);
        addLog(`[INFO] ${new Date().toLocaleString()} - 训练完成！`);
      }
    }, 2000);
  };

  // 停止训练
  const handleStopTraining = () => {
    setTraining(false);
    addLog(`[WARN] ${new Date().toLocaleString()} - 训练已终止`);
  };

  // 推理对比
  const handleCompare = () => {
    if (!testQuestion.trim()) return;

    setBaseAnswer('底座模型：您好，我可以帮您查询订单信息。请提供您的订单号或用户ID以便我为您查询。');
    setLoraAnswer('LoRA微调模型：好的，我来帮您查询订单。请问您的订单号是多少？根据您的问题，我会先识别您的意图，然后调用相应的工具来获取信息。');
    setAccuracy(85.5);
  };

  return (
    <div className="p-4 h-full overflow-auto">
      <Row gutter={12} className="mb-6">
        {/* 训练配置 */}
        <Col span={12}>
          <Card title="训练配置" className="h-full rounded-2xl border-gray-100 shadow-lg">
            <Form layout="vertical">
              <Form.Item label="基础模型">
                <Select
                  value={config.baseModel}
                  onChange={(v) => setConfig({ baseModel: v })}
                  options={modelOptions}
                  className="rounded-xl"
                />
              </Form.Item>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label="LoRA Rank">
                    <InputNumber
                      value={config.loraRank}
                      onChange={(v) => setConfig({ loraRank: v || 8 })}
                      min={1}
                      max={64}
                      className="w-full rounded-xl"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="LoRA Alpha">
                    <InputNumber
                      value={config.loraAlpha}
                      onChange={(v) => setConfig({ loraAlpha: v || 16 })}
                      min={1}
                      max={128}
                      className="w-full rounded-xl"
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label="Batch Size">
                    <InputNumber
                      value={config.batchSize}
                      onChange={(v) => setConfig({ batchSize: v || 4 })}
                      min={1}
                      max={32}
                      className="w-full rounded-xl"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="Epochs">
                    <InputNumber
                      value={config.epochs}
                      onChange={(v) => setConfig({ epochs: v || 10 })}
                      min={1}
                      max={100}
                      className="w-full rounded-xl"
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item label="学习率">
                <InputNumber
                  value={config.learningRate}
                  onChange={(v) => setConfig({ learningRate: v || 0.0002 })}
                  step={0.0001}
                  className="w-full rounded-xl"
                />
              </Form.Item>

              <Space>
                {isTraining ? (
                  <Button danger icon={<StopOutlined />} onClick={handleStopTraining} className="rounded-xl">
                    停止训练
                  </Button>
                ) : (
                  <Button type="primary" icon={<PlayCircleOutlined />} onClick={handleStartTraining} className="rounded-xl btn-glow">
                    开始训练
                  </Button>
                )}
                <Button icon={<UploadOutlined />} className="rounded-xl">上传数据集</Button>
              </Space>
            </Form>
          </Card>
        </Col>

        {/* 训练进度 */}
        <Col span={12}>
          <Card title="训练进度" className="h-full rounded-2xl border-gray-100 shadow-lg">
            <Row gutter={16} className="mb-6">
              <Col span={8}>
                <div className="bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl p-4 text-white">
                  <p className="text-xs opacity-80">当前Epoch</p>
                  <p className="text-3xl font-bold">{isTraining ? 3 : 0}<span className="text-lg opacity-80">/{config.epochs}</span></p>
                </div>
              </Col>
              <Col span={8}>
                <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl p-4 text-white">
                  <p className="text-xs opacity-80">当前Loss</p>
                  <p className="text-3xl font-bold">{isTraining ? '0.125' : '-'}</p>
                </div>
              </Col>
              <Col span={8}>
                <div className="flex flex-col items-center justify-center h-full">
                  <Progress
                    type="circle"
                    percent={isTraining ? 30 : 0}
                    status={isTraining ? 'active' : 'normal'}
                    strokeColor={{
                      '0%': '#6366f1',
                      '100%': '#8b5cf6',
                    }}
                    size={80}
                  />
                  <p className="text-xs text-gray-500 mt-2">训练进度</p>
                </div>
              </Col>
            </Row>

            <div className="h-48 mb-4 bg-gray-50 rounded-xl p-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lossData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="epoch" tick={{ fill: '#64748b' }} />
                  <YAxis tick={{ fill: '#64748b' }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#ffffff', 
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px'
                    }} 
                  />
                  <Line
                    type="monotone"
                    dataKey="loss"
                    stroke="#6366f1"
                    strokeWidth={3}
                    dot={{ fill: '#6366f1', strokeWidth: 2 }}
                    activeDot={{ fill: '#6366f1', strokeWidth: 3, r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* 训练日志 */}
            <div className="h-48 overflow-auto bg-gray-900 rounded-xl p-4">
              {trainingLogs.length > 0 ? (
                trainingLogs.map((log, idx) => (
                  <p key={idx} className="text-green-400 text-xs font-mono m-0 py-0.5">
                    {log}
                  </p>
                ))
              ) : (
                <p className="text-gray-500 text-xs text-center py-8">等待训练开始...</p>
              )}
              <div ref={logsEndRef} />
            </div>
          </Card>
        </Col>
      </Row>

      {/* 推理对比 */}
      <Card title="推理对比验证" className="rounded-2xl border-gray-100 shadow-lg">
        <Space direction="vertical" className="w-full">
          <Input.Search
            placeholder="输入测试问题..."
            value={testQuestion}
            onChange={(e) => setTestQuestion(e.target.value)}
            onSearch={handleCompare}
            enterButton="对比推理"
            className="rounded-xl"
          />

          {baseAnswer && (
            <Row gutter={16}>
              <Col span={12}>
                <Card className="rounded-xl border-gray-200 bg-gray-50">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                      <span className="text-blue-600 font-bold">B</span>
                    </div>
                    <span className="font-semibold text-gray-800">底座原生模型</span>
                  </div>
                  <p className="text-gray-600 text-sm">{baseAnswer}</p>
                </Card>
              </Col>
              <Col span={12}>
                <Card className="rounded-xl border-green-200 bg-green-50">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                      <span className="text-white font-bold">L</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-800">LoRA微调模型</span>
                      <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-full">准确率: {accuracy}%</span>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm">{loraAnswer}</p>
                </Card>
              </Col>
            </Row>
          )}
        </Space>
      </Card>
    </div>
  );
}