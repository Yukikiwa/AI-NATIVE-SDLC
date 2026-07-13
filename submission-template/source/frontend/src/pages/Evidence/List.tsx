import React, { useEffect, useState } from 'react';
import { Card, List, Tag, Button, Row, Col, Progress, Typography } from 'antd';
import { useNavigate } from 'umi';
import { listEvidence } from '../../services/api';

const { Text } = Typography;

const EvidenceList: React.FC = () => {
  const navigate = useNavigate();
  const [list, setList] = useState<any[]>([]);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const data = await listEvidence();
      setList(Array.isArray(data) ? data : data?.list || []);
    } catch (e) { console.error(e); }
  };

  const getCompleteness = (item: any) => {
    let done = 0;
    if (item.requirementTracing) done++;
    if (item.executionLogs) done++;
    if (item.testResults) done++;
    if (item.decision && item.decision !== 'pending') done++;
    return done;
  };

  const STATUS_MAP: Record<string, { color: string; label: string }> = {
    collecting: { color: '#3B82F6', label: '收集中' },
    pending_review: { color: '#F59E0B', label: '待验收' },
    approved: { color: '#059669', label: '已通过' },
    rejected: { color: '#EF4444', label: '已拒绝' },
  };

  return (
    <div>
      <h2>证据中心</h2>
      <List
        grid={{ gutter: 16, column: 2 }}
        dataSource={list}
        locale={{ emptyText: '暂无证据包' }}
        renderItem={(item: any) => {
          const status = STATUS_MAP[item.status] || { color: '#999', label: item.status };
          const completeness = getCompleteness(item);
          return (
            <List.Item>
              <Card hoverable onClick={() => navigate(`/evidence/${item.id}`)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <Text strong>{item.requirementTitle || `需求 #${item.requirementId}`}</Text>
                  <Tag color={status.color}>{status.label}</Tag>
                </div>
                <Progress percent={completeness * 25} size="small" format={() => `${completeness}/4 类`} />
              </Card>
            </List.Item>
          );
        }}
      />
    </div>
  );
};

export default EvidenceList;
