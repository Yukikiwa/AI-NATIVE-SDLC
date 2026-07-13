import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Button, Radio, message, Space } from 'antd';
import { getCurrentUser } from '../../services/api';

const SettingsPage: React.FC = () => {
  const [form] = Form.useForm();
  const [apiKey, setApiKey] = useState(localStorage.getItem('ai_api_key') || '');
  const [model, setModel] = useState(localStorage.getItem('ai_model') || 'claude-sonnet-4-20250514');
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const user = await getCurrentUser();
      form.setFieldsValue(user);
    } catch (e) { console.error(e); }
  };

  const handleSaveApiKey = () => {
    localStorage.setItem('ai_api_key', apiKey);
    localStorage.setItem('ai_model', model);
    message.success('AI 配置已保存');
  };

  const handleTestConnection = async () => {
    if (!apiKey) { message.warning('请先输入 API Key'); return; }
    setTesting(true);
    try {
      const resp = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({ model, max_tokens: 10, messages: [{ role: 'user', content: 'Hi' }] }),
      });
      if (resp.ok) message.success('连接成功！');
      else message.error(`连接失败: ${resp.status}`);
    } catch (e) {
      message.error('网络错误');
    } finally {
      setTesting(false);
    }
  };

  return (
    <div style={{ maxWidth: 600 }}>
      <h2>用户设置</h2>

      <Card title="👤 基本信息" size="small" style={{ marginBottom: 16 }}>
        <Form form={form} layout="vertical">
          <Form.Item label="用户名" name="username">
            <Input disabled />
          </Form.Item>
          <Form.Item label="显示名称" name="displayName">
            <Input />
          </Form.Item>
          <Button type="primary">保存修改</Button>
        </Form>
      </Card>

      <Card title="🏷️ 侧重标签" size="small" style={{ marginBottom: 16 }}>
        <Radio.Group defaultValue="general">
          <Radio value="product">产品侧重</Radio>
          <Radio value="dev">研发侧重</Radio>
          <Radio value="general">通用</Radio>
        </Radio.Group>
        <div style={{ marginTop: 12 }}>
          <Button type="primary">保存</Button>
        </div>
      </Card>

      <Card title="🤖 AI 配置" size="small">
        <Space direction="vertical" style={{ width: '100%' }}>
          <div>
            <div style={{ marginBottom: 4, fontSize: 13 }}>API Key</div>
            <Input.Password value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="sk-..." />
          </div>
          <div>
            <div style={{ marginBottom: 4, fontSize: 13 }}>模型</div>
            <Radio.Group value={model} onChange={e => setModel(e.target.value)}>
              <Radio value="claude-sonnet-4-20250514">Claude 4 Sonnet</Radio>
              <Radio value="claude-opus-4-20250514">Claude 4 Opus</Radio>
            </Radio.Group>
          </div>
          <Space>
            <Button type="primary" onClick={handleSaveApiKey}>保存</Button>
            <Button loading={testing} onClick={handleTestConnection}>测试连接</Button>
          </Space>
        </Space>
      </Card>
    </div>
  );
};

export default SettingsPage;