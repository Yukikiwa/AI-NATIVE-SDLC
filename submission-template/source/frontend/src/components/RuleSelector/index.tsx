import React from 'react';
import { Card, Radio, Button, Space, Descriptions, Input, Form, message } from 'antd';
import { SafetyOutlined, ThunderboltOutlined, RocketOutlined, CheckCircleOutlined } from '@ant-design/icons';

interface Rule {
  id: number;
  name: string;
  templateType: string;
  status: string;
  permissions: string;
  prohibitions: string;
  approvalPoints: string;
  verificationRequirements: string;
}

interface RuleSelectorProps {
  templates: Rule[];
  selectedType: string;
  onSelect: (templateType: string) => void;
  onActivate: (ruleId: number) => void;
  loading?: boolean;
}

const TEMPLATE_META: Record<string, { icon: React.ReactNode; color: string; desc: string }> = {
  conservative: { icon: <SafetyOutlined />, color: '#EF4444', desc: '每步确认，最高安全' },
  standard: { icon: <ThunderboltOutlined />, color: '#059669', desc: '合并前确认，推荐' },
  aggressive: { icon: <RocketOutlined />, color: '#F59E0B', desc: '仅发布前确认，最快' },
};

const RuleSelector: React.FC<RuleSelectorProps> = ({ templates, selectedType, onSelect, onActivate, loading }) => {
  const selectedRule = templates.find(t => t.templateType === selectedType);

  return (
    <div style={{ padding: 16 }}>
      <h3 style={{ marginBottom: 16 }}>选择执行规则</h3>
      <Space size={16} style={{ display: 'flex', marginBottom: 24 }}>
        {templates.map(t => {
          const meta = TEMPLATE_META[t.templateType] || { icon: <CheckCircleOutlined />, color: '#999', desc: '' };
          const isSelected = selectedType === t.templateType;
          return (
            <Card
              key={t.id}
              hoverable
              size="small"
              style={{
                width: 180,
                border: isSelected ? `2px solid #059669` : '1px solid #E5E5E5',
                cursor: 'pointer',
              }}
              onClick={() => onSelect(t.templateType)}
            >
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 28, color: meta.color, marginBottom: 8 }}>{meta.icon}</div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{t.name}</div>
                <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>{meta.desc}</div>
              </div>
            </Card>
          );
        })}
      </Space>

      {selectedRule && (
        <Card size="small" title={`${selectedRule.name} - 可微调`} style={{ marginBottom: 16 }}>
          <Descriptions column={1} size="small">
            <Descriptions.Item label="✅ 允许">
              {selectedRule.permissions || '无'}
            </Descriptions.Item>
            <Descriptions.Item label="❌ 禁止">
              {selectedRule.prohibitions || '无'}
            </Descriptions.Item>
            <Descriptions.Item label="🔒 审批点">
              {selectedRule.approvalPoints || '无'}
            </Descriptions.Item>
            <Descriptions.Item label="📋 验证">
              {selectedRule.verificationRequirements || '无'}
            </Descriptions.Item>
          </Descriptions>
          <Button type="primary" loading={loading} onClick={() => onActivate(selectedRule.id)} style={{ marginTop: 12 }}>
            确认激活
          </Button>
        </Card>
      )}
    </div>
  );
};

export default RuleSelector;
