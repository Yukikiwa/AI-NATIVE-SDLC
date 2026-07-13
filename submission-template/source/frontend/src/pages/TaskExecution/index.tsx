import React, { useEffect, useState } from 'react';
import { Card, Descriptions, Button, Space, Tag, List, Modal, Input, message, Row, Col } from 'antd';
import { useParams, useNavigate } from 'umi';
import AIChat from '../../components/AIChat';
import StateTag from '../../components/StateTag';

const TaskExecution: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [approvalModal, setApprovalModal] = useState(false);
  const [approvalAction, setApprovalAction] = useState<'approve' | 'reject'>('approve');

  const TASK_TYPE_LABELS: Record<string, string> = {
    analysis: '分析', coding: '编码', testing: '测试', documentation: '文档',
  };

  return (
    <div>
      <Button onClick={() => navigate(-1)} style={{ marginBottom: 16 }}>← 返回</Button>
      <Row gutter={24}>
        {/* 左侧：AI 执行输出 */}
        <Col span={14}>
          <Card title="📡 AI 执行输出" style={{ height: '70vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ flex: 1, overflow: 'auto' }}>
              <AIChat
                systemPrompt="你是受控执行的 AI Agent，遵守以下规则..."
                contextType="task"
                contextId={Number(id)}
                conversationType="execution"
                onApprovalPoint={() => setApprovalModal(true)}
              />
            </div>
          </Card>
        </Col>

        {/* 右侧：状态面板 */}
        <Col span={10}>
          <Card title="状态面板" size="small" style={{ marginBottom: 16 }}>
            <Descriptions column={1} size="small">
              <Descriptions.Item label="任务ID">{id}</Descriptions.Item>
              <Descriptions.Item label="规则">标准模式</Descriptions.Item>
            </Descriptions>
          </Card>

          <Card title="📦 产出物" size="small" style={{ marginBottom: 16 }}>
            <List
              size="small"
              dataSource={[{ name: '分析报告.md', status: 'done' }, { name: '优化建议.md', status: 'done' }]}
              renderItem={(item: any) => (
                <List.Item>
                  <Space>
                    <Tag color={item.status === 'done' ? '#059669' : '#999'}>{item.status === 'done' ? '✓' : '...'}</Tag>
                    {item.name}
                  </Space>
                </List.Item>
              )}
            />
          </Card>

          <Card title="🔒 审批" size="small">
            <p style={{ fontSize: 13, color: '#525252' }}>AI 建议修改加密方式为 bcrypt</p>
            <Space>
              <Button type="primary" onClick={() => { setApprovalAction('approve'); setApprovalModal(true); }}>确认通过</Button>
              <Button danger onClick={() => { setApprovalAction('reject'); setApprovalModal(true); }}>拒绝</Button>
            </Space>
          </Card>
        </Col>
      </Row>

      <Modal
        title={approvalAction === 'approve' ? '确认通过' : '拒绝任务'}
        open={approvalModal}
        onOk={() => { setApprovalModal(false); message.success(approvalAction === 'approve' ? '已通过' : '已拒绝'); }}
        onCancel={() => setApprovalModal(false)}
      >
        {approvalAction === 'reject' && <Input.TextArea rows={3} placeholder="请输入拒绝原因" />}
      </Modal>
    </div>
  );
};

export default TaskExecution;
