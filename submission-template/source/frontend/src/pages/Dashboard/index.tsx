import React, { useEffect, useState } from 'react';
import { Card, Input, List, Tag, Row, Col, Typography, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useNavigate } from 'umi';
import { listMyClarify, listMyExecute, createRequirement } from '../../services/api';
import StateTag from '../../components/StateTag';

const { Title, Text } = Typography;

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [clarifyList, setClarifyList] = useState<any[]>([]);
  const [executeList, setExecuteList] = useState<any[]>([]);
  const [quickInput, setQuickInput] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [clarify, execute] = await Promise.all([listMyClarify(), listMyExecute()]);
      // Backend returns array directly (not PageResult)
      setClarifyList(Array.isArray(clarify) ? clarify : clarify?.list || []);
      setExecuteList(Array.isArray(execute) ? execute : execute?.list || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleQuickCreate = async () => {
    if (!quickInput.trim()) return;
    setLoading(true);
    try {
      const req = await createRequirement({ title: quickInput.trim(), rawIdea: quickInput.trim() });
      message.success('需求已创建');
      navigate(`/requirement/${req.id}`);
    } catch (e: any) {
      message.error(e.message || '创建失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* 快速输入 */}
      <Card style={{ marginBottom: 24 }}>
        <Input.Search
          placeholder="💡 输入想法，开始新需求..."
          enterButton="开始"
          size="large"
          value={quickInput}
          onChange={e => setQuickInput(e.target.value)}
          onSearch={handleQuickCreate}
          loading={loading}
        />
      </Card>

      <Row gutter={24}>
        {/* 左侧：待我澄清 + 待我执行 */}
        <Col span={16}>
          <Card title={<span>📋 待我澄清 ({clarifyList.length})</span>} style={{ marginBottom: 16 }} size="small">
            <List
              dataSource={clarifyList}
              locale={{ emptyText: '暂无待澄清需求' }}
              renderItem={item => (
                <List.Item
                  style={{ cursor: 'pointer', padding: '8px 12px' }}
                  onClick={() => navigate(`/requirement/${item.id}`)}
                >
                  <List.Item.Meta
                    title={<span>{item.title} <StateTag status={item.phase} /></span>}
                    description={`执行：${item.executorName || '自己'} · ${item.createdAt?.substring(0, 10) || ''}`}
                  />
                </List.Item>
              )}
            />
          </Card>

          <Card title={<span>🔧 待我执行 ({executeList.length})</span>} size="small">
            <List
              dataSource={executeList}
              locale={{ emptyText: '暂无待执行需求' }}
              renderItem={item => (
                <List.Item
                  style={{ cursor: 'pointer', padding: '8px 12px' }}
                  onClick={() => navigate(`/requirement/${item.id}`)}
                >
                  <List.Item.Meta
                    title={<span>{item.title} <StateTag status={item.phase} /></span>}
                    description={`澄清：${item.clarifierName || '自己'} · ${item.createdAt?.substring(0, 10) || ''}`}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>

        {/* 右侧：提示信息 */}
        <Col span={8}>
          <Card title="使用指南" size="small">
            <ul style={{ paddingLeft: 16, margin: 0, fontSize: 13, color: '#525252', lineHeight: '2em' }}>
              <li>在上方输入框输入想法，创建新需求</li>
              <li>进入需求详情页，与 AI 对话澄清需求</li>
              <li>审批需求后，选择执行规则</li>
              <li>AI 拆分任务，确认后开始执行</li>
              <li>审核证据包，做出发布决策</li>
              <li>沉淀可复用知识</li>
            </ul>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
