import { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Modal,
  Form,
  Input,
  Select,
  Space,
  Tag,
  message,
  Popconfirm,
  Row,
  Col,
  Spin,
  Upload,
} from 'antd';
import { Button } from '@/components/ui/button';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  SearchOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { ragApi } from '@/api';
import type { FAQItem, DocumentItem } from '@/types';

const { TextArea } = Input;

const tagOptions = [
  { value: '售前', label: '售前' },
  { value: '订单', label: '订单' },
  { value: '物流', label: '物流' },
  { value: '售后', label: '售后' },
  { value: '通用', label: '通用' },
];

export default function RAGPage() {
  const [faqList, setFAQList] = useState<FAQItem[]>([]);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [collections, setCollections] = useState<Record<string, string>>({});
  const [collectionStats, setCollectionStats] = useState<Record<string, { label: string; document_count: number; chunk_count: number }>>({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FAQItem | null>(null);
  const [testQuery, setTestQuery] = useState('');
  const [testResults, setTestResults] = useState<any>(null);
  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isVectorizing, setIsVectorizing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'faq' | 'document'>('document');
  const [form] = Form.useForm();

  // 加载数据
  useEffect(() => {
    loadFAQs();
    loadCollections();
    loadCollectionStats();
    loadDocuments();
  }, []);

  const loadFAQs = async () => {
    setLoading(true);
    try {
      const res = await ragApi.getFAQs();
      if (res.data?.success) {
        setFAQList(res.data.data || []);
      }
    } catch (error) {
      console.error('加载FAQ失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCollections = async () => {
    try {
      const res = await ragApi.getCollections();
      if (res.data?.success) {
        setCollections(res.data.data || {});
        setSelectedCollections(Object.keys(res.data.data || {}));
      }
    } catch (error) {
      console.error('加载文档库列表失败:', error);
    }
  };

  const loadCollectionStats = async () => {
    try {
      const res = await ragApi.getCollectionStats();
      if (res.data?.success) {
        setCollectionStats(res.data.data || {});
      }
    } catch (error) {
      console.error('加载文档库统计失败:', error);
    }
  };

  const loadDocuments = async () => {
    try {
      const res = await ragApi.getDocuments();
      if (res.data?.success) {
        setDocuments(res.data.data || []);
      }
    } catch (error) {
      console.error('加载文档列表失败:', error);
    }
  };

  // 打开新增/编辑弹窗
  const openModal = (item?: FAQItem) => {
    if (item) {
      setEditingItem(item);
      form.setFieldsValue(item);
    } else {
      setEditingItem(null);
      form.resetFields();
    }
    setIsModalOpen(true);
  };

  // 保存FAQ
  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      
      if (editingItem) {
        await ragApi.updateFAQ(editingItem.id, values);
        message.success('FAQ已更新');
      } else {
        await ragApi.addFAQ(values);
        message.success('FAQ已添加');
      }
      
      setIsModalOpen(false);
      form.resetFields();
      loadFAQs();
    } catch (error) {
      console.error('保存FAQ失败:', error);
    }
  };

  // 删除FAQ
  const handleDeleteFAQ = async (id: string) => {
    try {
      await ragApi.deleteFAQ(id);
      message.success('FAQ已删除');
      loadFAQs();
    } catch (error) {
      console.error('删除FAQ失败:', error);
    }
  };

  // 删除文档
  const handleDeleteDocument = async (docName: string, collection: string) => {
    try {
      await ragApi.deleteDocument(docName, collection);
      message.success('文档已删除');
      loadDocuments();
      loadCollectionStats();
    } catch (error) {
      console.error('删除文档失败:', error);
    }
  };

  // 上传文档
  const handleUpload = async (file: any) => {
    setIsUploading(true);
    try {
      const collection = selectedCollections[0] || 'product';
      await ragApi.uploadDocument(file, collection);
      message.success(`文档 ${file.name} 上传成功`);
      loadDocuments();
      loadCollectionStats();
    } catch (error) {
      console.error('上传文档失败:', error);
      message.error('上传文档失败');
    } finally {
      setIsUploading(false);
    }
    return false; // 阻止自动上传
  };

  // 测试检索
  const handleTestSearch = async () => {
    if (!testQuery.trim()) return;
    setIsSearching(true);
    try {
      const res = await ragApi.searchDocuments({ 
        query: testQuery, 
        collections: selectedCollections.length > 0 ? selectedCollections : undefined,
        top_k: 3 
      });
      if (res.data?.success) {
        setTestResults(res.data.data);
      }
    } catch (error) {
      console.error('检索测试失败:', error);
    } finally {
      setIsSearching(false);
    }
  };

  // 重新向量化
  const handleRevectorize = async () => {
    setIsVectorizing(true);
    try {
      await ragApi.vectorize();
      message.success('向量化完成');
    } catch (error) {
      console.error('向量化失败:', error);
      message.error('向量化失败');
    } finally {
      setIsVectorizing(false);
    }
  };

  const faqColumns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '问题',
      dataIndex: 'question',
      key: 'question',
      ellipsis: true,
    },
    {
      title: '答案',
      dataIndex: 'answer',
      key: 'answer',
      ellipsis: true,
      width: 300,
    },
    {
      title: '标签',
      dataIndex: 'tags',
      key: 'tags',
      render: (tags: string[]) => (
        <Space wrap>
          {tags?.map((t) => <Tag key={t}>{t}</Tag>)}
        </Space>
      ),
    },
    {
      title: '更新时间',
      dataIndex: 'updated_at',
      key: 'updated_at',
      width: 180,
      render: (time: string) => time ? time.replace('T', ' ').slice(0, 19) : '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_: any, record: FAQItem) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => openModal(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除此FAQ？"
            onConfirm={() => handleDeleteFAQ(record.id)}
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const documentColumns = [
    {
      title: '文件名',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
    },
    {
      title: '所属库',
      dataIndex: 'collection_label',
      key: 'collection_label',
      render: (label: string) => <Tag color="blue">{label}</Tag>,
    },
    {
      title: '分块数',
      dataIndex: 'chunks_count',
      key: 'chunks_count',
    },
    {
      title: '上传时间',
      dataIndex: 'upload_time',
      key: 'upload_time',
      render: (time: number) => new Date(time * 1000).toLocaleString(),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: DocumentItem) => (
        <Popconfirm
          title="确定删除此文档？"
          onConfirm={() => handleDeleteDocument(record.name, record.collection)}
        >
          <Button type="link" danger icon={<DeleteOutlined />}>
            删除
          </Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <div className="p-4 h-full overflow-auto">
      {/* Tab切换 */}
      <div className="mb-6">
        <div className="inline-flex p-1 bg-gray-100 rounded-xl">
          <Button
            type={activeTab === 'faq' ? 'primary' : 'text'}
            onClick={() => setActiveTab('faq')}
            className={`rounded-lg mx-1 transition-all duration-300 ${activeTab === 'faq' ? 'shadow-md' : ''}`}
          >
            FAQ问答库
          </Button>
          <Button
            type={activeTab === 'document' ? 'primary' : 'text'}
            onClick={() => setActiveTab('document')}
            className={`rounded-lg mx-1 transition-all duration-300 ${activeTab === 'document' ? 'shadow-md' : ''}`}
          >
            文档知识库
          </Button>
        </div>
      </div>

      {activeTab === 'faq' ? (
        <Row gutter={12} className="mb-4">
          {/* FAQ列表 */}
          <Col span={16}>
            <Card
              title="FAQ知识库"
              extra={
                <Space>
                  <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()} className="rounded-xl btn-glow">
                    新增FAQ
                  </Button>
                  <Button icon={<ReloadOutlined />} onClick={handleRevectorize} loading={isVectorizing} className="rounded-xl">
                    重新向量化
                  </Button>
                  <Button icon={<ReloadOutlined />} onClick={loadFAQs} className="rounded-xl">
                    刷新
                  </Button>
                </Space>
              }
              className="rounded-2xl border-gray-100 shadow-lg"
            >
              <Spin spinning={loading}>
                <Table
                  columns={faqColumns}
                  dataSource={faqList}
                  rowKey="id"
                  pagination={{ pageSize: 10 }}
                  className="rounded-xl"
                />
              </Spin>
            </Card>
          </Col>

          {/* 检索测试 */}
          <Col span={8}>
            <Card title="FAQ检索测试" className="mb-4 rounded-xl border-gray-100 shadow-md">
              <Space direction="vertical" className="w-full">
                <Input
                  placeholder="输入测试query..."
                  value={testQuery}
                  onChange={(e) => setTestQuery(e.target.value)}
                  suffix={
                    <Button
                      type="text"
                      icon={<SearchOutlined />}
                      onClick={handleTestSearch}
                      loading={isSearching}
                    />
                  }
                  className="rounded-xl"
                />
                <Button block onClick={handleTestSearch} loading={isSearching} className="rounded-xl btn-glow">
                  测试检索
                </Button>
              </Space>
            </Card>

            {/* 混合检索结果 */}
            <Card title="检索结果" size="small">
              {testResults?.length > 0 ? (
                testResults.map((result: any, idx: number) => (
                  <Card key={idx} size="small" className="mb-2">
                    <p className="font-medium">{result.content}</p>
                    <Tag color="purple">分数: {result.score?.toFixed(2)}</Tag>
                  </Card>
                ))
              ) : (
                <p className="text-gray-400">暂无数据</p>
              )}
            </Card>
          </Col>
        </Row>
      ) : (
        <Row gutter={16} className="mb-6">
          {/* 文档库统计 */}
          <Col span={24}>
            <Card title="文档库统计" className="rounded-2xl border-gray-100 shadow-lg">
              <Row gutter={16}>
                {Object.entries(collectionStats).map(([key, stat]) => (
                  <Col span={6} key={key}>
                    <Card size="small" className="rounded-xl border-gray-100 card-hover">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
                          <span className="text-white text-sm font-bold">{key.slice(0, 2).toUpperCase()}</span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{stat.label}</p>
                        </div>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">文档数:</span>
                        <span className="font-semibold text-indigo-600">{stat.document_count}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">分块数:</span>
                        <span className="font-semibold text-purple-600">{stat.chunk_count}</span>
                      </div>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Card>
          </Col>

          {/* 文档上传和列表 */}
          <Col span={16}>
            <Card
              title="文档列表"
              extra={
                <Space>
                  <Select
                    mode="multiple"
                    value={selectedCollections}
                    onChange={setSelectedCollections}
                    style={{ width: 200 }}
                    options={Object.entries(collections).map(([key, label]) => ({
                      value: key,
                      label,
                    }))}
                    className="rounded-xl"
                  />
                  <Upload
                    accept=".pdf,.doc,.docx,.txt,.xlsx,.xls"
                    showUploadList={false}
                    beforeUpload={handleUpload}
                  >
                    <Button icon={<UploadOutlined />} loading={isUploading} className="rounded-xl btn-glow">
                      上传文档
                    </Button>
                  </Upload>
                  <Button icon={<ReloadOutlined />} onClick={loadDocuments} className="rounded-xl">
                    刷新
                  </Button>
                </Space>
              }
              className="rounded-2xl border-gray-100 shadow-lg"
            >
              <Table
                columns={documentColumns}
                dataSource={documents}
                rowKey="name"
                pagination={{ pageSize: 10 }}
                className="rounded-xl"
              />
            </Card>
          </Col>

          {/* 文档检索测试 */}
          <Col span={8}>
            <Card title="文档检索测试" className="rounded-xl border-gray-100 shadow-md">
              <Space direction="vertical" className="w-full">
                <Input
                  placeholder="输入测试query..."
                  value={testQuery}
                  onChange={(e) => setTestQuery(e.target.value)}
                  suffix={
                    <Button
                      type="text"
                      icon={<SearchOutlined />}
                      onClick={handleTestSearch}
                      loading={isSearching}
                    />
                  }
                  className="rounded-xl"
                />
                <Button block onClick={handleTestSearch} loading={isSearching} className="rounded-xl btn-glow">
                  测试检索
                </Button>
              </Space>
            </Card>

            {/* 检索结果 */}
            <Card title="检索结果" size="small" className="rounded-xl border-gray-100 shadow-md">
              {testResults?.length > 0 ? (
                testResults.map((result: any, idx: number) => (
                  <Card key={idx} size="small" className="mb-2 rounded-lg border-gray-100 card-hover">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-500">{result.doc_name}</span>
                      <Tag color="blue" className="rounded-full">{result.collection_label}</Tag>
                    </div>
                    <p className="font-medium text-sm text-gray-800">{result.content.slice(0, 100)}...</p>
                    <Tag color="green" className="rounded-full mt-2">分数: {result.score?.toFixed(4)}</Tag>
                  </Card>
                ))
              ) : (
                <p className="text-gray-400 text-center py-8">暂无数据</p>
              )}
            </Card>
          </Col>
        </Row>
      )}

      {/* 新增/编辑弹窗 */}
      <Modal
        title={editingItem ? '编辑FAQ' : '新增FAQ'}
        open={isModalOpen}
        onOk={handleSave}
        onCancel={() => setIsModalOpen(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="question"
            label="问题"
            rules={[{ required: true, message: '请输入问题' }]}
          >
            <Input placeholder="请输入问题" />
          </Form.Item>
          <Form.Item
            name="answer"
            label="答案"
            rules={[{ required: true, message: '请输入答案' }]}
          >
            <TextArea rows={4} placeholder="请输入标准答案" />
          </Form.Item>
          <Form.Item name="tags" label="标签">
            <Select mode="multiple" options={tagOptions} placeholder="选择标签" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 向量化loading */}
      {isVectorizing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Spin size="large" tip="正在向量化..." />
        </div>
      )}
    </div>
  );
}