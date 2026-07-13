import React, { useEffect, useState } from 'react';
import { Card, List, Input, Select, Button, Row, Col, Tag, Typography, message, Space } from 'antd';
import { listKnowledge, createKnowledge } from '../../services/api';

const { Text } = Typography;

const TYPE_OPTIONS = [
  { value: '', label: '全部类型' },
  { value: 'prompt_template', label: 'Prompt模板' },
  { value: 'requirement_template', label: '需求结构模板' },
  { value: 'rule_adjustment', label: '规则调整记录' },
  { value: 'lesson_learned', label: '教训与修正' },
];

const TYPE_COLORS: Record<string, string> = {
  prompt_template: '#3B82F6',
  requirement_template: '#059669',
  rule_adjustment: '#F59E0B',
  lesson_learned: '#EF4444',
};

const KnowledgePage: React.FC = () => {
  const [list, setList] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [typeFilter, setTypeFilter] = useState('');
  const [keyword, setKeyword] = useState('');
  const [newItem, setNewItem] = useState({ type: 'prompt_template', title: '', content: '' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const data = await listKnowledge(typeFilter, keyword);
      const items = Array.isArray(data) ? data : data?.list || [];
      setList(items);
      if (items.length > 0 && !selected) setSelected(items[0]);
    } catch (e) { console.error(e); }
  };

  const handleCreate = async () => {
    try {
      await createKnowledge(newItem);
      message.success('知识条目已创建');
      setNewItem({ type: 'prompt_template', title: '', content: '' });
      loadData();
    } catch (e: any) { message.error(e.message); }
  };

  return (
    <div>
      <Row gutter={24}>
        <Col span={8}>
          <Space style={{ marginBottom: 16, width: '100%' }} direction="vertical">
            <Input.Search placeholder="搜索知识..." value={keyword} onChange={e => setKeyword(e.target.value)} onSearch={loadData} />
            <Select options={TYPE_OPTIONS} value={typeFilter} onChange={v => { setTypeFilter(v); loadData(); }} style={{ width: '100%' }} />
          </Space>
          <List
            dataSource={list}
            renderItem={(item: any) => (
              <List.Item onClick={() => setSelected(item)} style={{ cursor: 'pointer', padding: '8px 12px', background: selected?.id === item.id ? '#F0FDF4' : 'transparent' }}>
                <Space direction="vertical" size={2}>
                  <Text strong>{item.title}</Text>
                  <Tag color={TYPE_COLORS[item.type] || '#999'}>{item.type}</Tag>
                </Space>
              </List.Item>
            )}
            locale={{ emptyText: '暂无知识条目' }}
          />
          <Card title="新建知识" size="small" style={{ marginTop: 16 }}>
            <Select options={TYPE_OPTIONS.slice(1)} value={newItem.type} onChange={v => setNewItem({ ...newItem, type: v })} style={{ width: '100%', marginBottom: 8 }} />
            <Input placeholder="标题" value={newItem.title} onChange={e => setNewItem({ ...newItem, title: e.target.value })} style={{ marginBottom: 8 }} />
            <Input.TextArea rows={4} placeholder="内容" value={newItem.content} onChange={e => setNewItem({ ...newItem, content: e.target.value })} style={{ marginBottom: 8 }} />
            <Button type="primary" block onClick={handleCreate}>创建</Button>
          </Card>
        </Col>
        <Col span={16}>
          {selected ? (
            <Card title={selected.title}>
              <Tag color={TYPE_COLORS[selected.type] || '#999'} style={{ marginBottom: 16 }}>{selected.type}</Tag>
              <div style={{ whiteSpace: 'pre-wrap', fontSize: 14 }}>{selected.content}</div>
            </Card>
          ) : (
            <Card><div style={{ textAlign: 'center', padding: 40, color: '#999' }}>请选择左侧知识条目</div></Card>
          )}
        </Col>
      </Row>
    </div>
  );
};

export default KnowledgePage;