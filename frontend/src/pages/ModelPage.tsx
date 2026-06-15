import { useState, useRef, useEffect } from 'react';
import {
  Card,
  Form,
  Input,
  InputNumber,
  Select,
  Button,
  Progress,
  Space,
  Row,
  Col,
  Statistic,
  Alert,
} from 'antd';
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
      <Row gutter={12} className="mb-4">
        {/* 训练配置 */}
        <Col span={12}>
          <Card title="训练配置" className="h-full">
            <Form layout="vertical">
              <Form.Item label="基础模型">
                <Select
                  value={config.baseModel}
                  onChange={(v) => setConfig({ baseModel: v })}
                  options={modelOptions}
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
                      className="w-full"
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
                      className="w-full"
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
                      className="w-full"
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
                      className="w-full"
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item label="学习率">
                <InputNumber
                  value={config.learningRate}
                  onChange={(v) => setConfig({ learningRate: v || 0.0002 })}
                  step={0.0001}
                  className="w-full"
                />
              </Form.Item>

              <Space>
                {isTraining ? (
                  <Button danger icon={<StopOutlined />} onClick={handleStopTraining}>
                    停止训练
                  </Button>
                ) : (
                  <Button type="primary" icon={<PlayCircleOutlined />} onClick={handleStartTraining}>
                    开始训练
                  </Button>
                )}
                <Button icon={<UploadOutlined />}>上传数据集</Button>
              </Space>
            </Form>
          </Card>
        </Col>

        {/* 训练进度 */}
        <Col span={12}>
          <Card title="训练进度" className="h-full">
            <Row gutter={16} className="mb-4">
              <Col span={8}>
                <Statistic
                  title="当前Epoch"
                  value={isTraining ? 3 : 0}
                  suffix={`/ ${config.epochs}`}
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="当前Loss"
                  value={isTraining ? 0.125 : '-'}
                  precision={3}
                />
              </Col>
              <Col span={8}>
                <Progress
                  type="circle"
                  percent={isTraining ? 30 : 0}
                  status={isTraining ? 'active' : 'normal'}
                />
              </Col>
            </Row>

            <div className="h-48 mb-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lossData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="epoch" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="loss"
                    stroke="#1677ff"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* 训练日志 */}
            <div className="h-48 overflow-auto bg-gray-900 p-2 rounded">
              {trainingLogs.map((log, idx) => (
                <p key={idx} className="text-green-400 text-xs font-mono m-0">
                  {log}
                </p>
              ))}
              <div ref={logsEndRef} />
            </div>
          </Card>
        </Col>
      </Row>

      {/* 推理对比 */}
      <Card title="推理对比验证">
        <Space direction="vertical" className="w-full">
          <Input.Search
            placeholder="输入测试问题..."
            value={testQuestion}
            onChange={(e) => setTestQuestion(e.target.value)}
            onSearch={handleCompare}
            enterButton="对比推理"
          />

          {baseAnswer && (
            <Row gutter={16}>
              <Col span={12}>
                <Alert
                  message="底座原生模型"
                  description={baseAnswer}
                  type="info"
                  showIcon
                />
              </Col>
              <Col span={12}>
                <Alert
                  message={`LoRA微调模型 (准确率: ${accuracy}%)`}
                  description={loraAnswer}
                  type="success"
                  showIcon
                />
              </Col>
            </Row>
          )}
        </Space>
      </Card>
    </div>
  );
}