import React, { useEffect, useState } from 'react';
import { Card, Tabs, Descriptions, Button, Radio, Input, Space, List, Tag, message } from 'antd';
import { useParams, useNavigate } from 'umi';
import { getEvidenceById, reviewEvidence } from '../../services/api';

const EvidenceDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [evidence, setEvidence] = useState<any>(null);
  const [decision, setDecision] = useState<string>('approved');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { loadData(); }, [id]);

  const loadData = async () => {
    try {
      const data = await getEvidenceById(Number(id));
      setEvidence(data);
    } catch (e) { message.error('加载失败'); }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await reviewEvidence(Number(id), { decision, decisionReason: reason });
      message.success('决策已提交');
      loadData();
    } catch (e: any) { message.error(e.message); } finally { setSubmitting(false); }
  };

  if (!evidence) return null;

  return (
    <div>
      <Button onClick={() => navigate('/evidence')} style={{ marginBottom: 16 }}>← 返回列表</Button>

      <h2>{evidence.requirementTitle || `证据包 #${id}`}</h2>
      <Tag color={evidence.status === 'approved' ? '#059669' : evidence.status === 'rejected' ? '#EF4444' : '#F59E0B'}>
        {evidence.status}
      </Tag>

      <Tabs defaultActiveKey="tracing" style={{ marginTop: 16 }} items={[
        {
          key: 'tracing',
          label: '需求追踪',
          children: (
            <Card size="small">
              <Descriptions column={1} size="small">
                <Descriptions.Item label="原始想法">{evidence.requirementTracing || '暂无'}</Descriptions.Item>
                <Descriptions.Item label="验收标准覆盖">{evidence.acceptanceChecklist || '暂无'}</Descriptions.Item>
              </Descriptions>
            </Card>
          ),
        },
        {
          key: 'process',
          label: '执行过程',
          children: (
            <Card size="small">
              <Descriptions column={1} size="small">
                <Descriptions.Item label="执行日志">{evidence.executionLogs || '暂无'}</Descriptions.Item>
                <Descriptions.Item label="规则遵守">{evidence.ruleCompliance || '暂无'}</Descriptions.Item>
                <Descriptions.Item label="AI对话引用">{evidence.conversationRefs || '暂无'}</Descriptions.Item>
              </Descriptions>
            </Card>
          ),
        },
        {
          key: 'result',
          label: '验证结果',
          children: (
            <Card size="small">
              <Descriptions column={1} size="small">
                <Descriptions.Item label="测试结果">{evidence.testResults || '暂无'}</Descriptions.Item>
                <Descriptions.Item label="产出物质量">{evidence.artifactQuality || '暂无'}</Descriptions.Item>
              </Descriptions>
            </Card>
          ),
        },
        {
          key: 'decision',
          label: '发布决策',
          children: (
            <Card size="small">
              {evidence.decision && evidence.decision !== 'pending' ? (
                <Descriptions column={1} size="small">
                  <Descriptions.Item label="决策">{evidence.decision}</Descriptions.Item>
                  <Descriptions.Item label="理由">{evidence.decisionReason}</Descriptions.Item>
                  <Descriptions.Item label="决策时间">{evidence.decidedAt}</Descriptions.Item>
                </Descriptions>
              ) : (
                <div>
                  <Radio.Group value={decision} onChange={e => setDecision(e.target.value)} style={{ marginBottom: 16 }}>
                    <Radio value="approved">通过</Radio>
                    <Radio value="rejected">拒绝</Radio>
                  </Radio.Group>
                  <Input.TextArea rows={3} placeholder="请输入决策理由" value={reason} onChange={e => setReason(e.target.value)} style={{ marginBottom: 16 }} />
                  <Button type="primary" loading={submitting} onClick={handleSubmit}>提交决策</Button>
                </div>
              )}
            </Card>
          ),
        },
      ]} />
    </div>
  );
};

export default EvidenceDetail;
