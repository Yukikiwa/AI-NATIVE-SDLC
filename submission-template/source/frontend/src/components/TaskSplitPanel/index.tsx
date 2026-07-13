import React, { useState } from 'react';
import { Card, List, Tag, Button, Input, Select, Space, Modal, message } from 'antd';
import { PlusOutlined, DeleteOutlined, EditOutlined, CheckCircleOutlined } from '@ant-design/icons';

interface TaskItem {
  id?: number;
  title: string;
  taskType: string;
  description: string;
  dependencies: number[];
}

interface TaskSplitPanelProps {
  tasks: TaskItem[];
  onChange: (tasks: TaskItem[]) => void;
  onConfirm: () => void;
  onRegenerate: () => void;
  loading?: boolean;
}

const TASK_TYPE_CONFIG: Record<string, { label: string; color: string }> = {
  analysis: { label: '分析', color: '#3B82F6' },
  coding: { label: '编码', color: '#059669' },
  testing: { label: '测试', color: '#F59E0B' },
  documentation: { label: '文档', color: '#8B5CF6' },
};

const TaskSplitPanel: React.FC<TaskSplitPanelProps> = ({ tasks, onChange, onConfirm, onRegenerate, loading }) => {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<TaskItem | null>(null);

  const handleAdd = () => {
    const newTask: TaskItem = {
      title: '',
      taskType: 'analysis',
      description: '',
      dependencies: [],
    };
    onChange([...tasks, newTask]);
    setEditingIndex(tasks.length);
    setEditForm(newTask);
  };

  const handleDelete = (index: number) => {
    const newTasks = tasks.filter((_, i) => i !== index);
    // Update dependency indices
    newTasks.forEach(t => {
      t.dependencies = t.dependencies
        .filter(d => d !== index)
        .map(d => d > index ? d - 1 : d);
    });
    onChange(newTasks);
  };

  const handleSave = () => {
    if (editingIndex !== null && editForm) {
      const newTasks = [...tasks];
      newTasks[editingIndex] = editForm;
      onChange(newTasks);
      setEditingIndex(null);
      setEditForm(null);
    }
  };

  return (
    <div style={{ padding: 16 }}>
      <h3 style={{ marginBottom: 16 }}>📋 任务拆分方案（AI生成）</h3>
      <List
        dataSource={tasks}
        renderItem={(task, index) => {
          const typeConfig = TASK_TYPE_CONFIG[task.taskType] || { label: '未知', color: '#999' };
          const isEditing = editingIndex === index;

          return (
            <List.Item
              actions={[
                <Button size="small" icon={<EditOutlined />} onClick={() => { setEditingIndex(index); setEditForm({ ...task }); }} />,
                <Button size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete(index)} />,
              ]}
              style={{ padding: '8px 12px', background: isEditing ? '#F0FDF4' : 'transparent', borderRadius: 6, marginBottom: 4 }}
            >
              {isEditing && editForm ? (
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Space>
                    <span style={{ fontWeight: 600 }}>{index + 1}.</span>
                    <Select value={editForm.taskType} onChange={v => setEditForm({ ...editForm, taskType: v })} size="small" style={{ width: 100 }}>
                      {Object.entries(TASK_TYPE_CONFIG).map(([k, v]) => <Select.Option key={k} value={k}>{v.label}</Select.Option>)}
                    </Select>
                    <Input value={editForm.title} onChange={e => setEditForm({ ...editForm, title: e.target.value })} size="small" placeholder="任务标题" style={{ width: 300 }} />
                  </Space>
                  <Space>
                    <span style={{ fontSize: 12, color: '#999' }}>前置任务:</span>
                    <Select
                      mode="multiple"
                      value={editForm.dependencies}
                      onChange={v => setEditForm({ ...editForm, dependencies: v })}
                      size="small"
                      style={{ width: 300 }}
                      placeholder="无前置依赖"
                    >
                      {tasks.map((_, i) => i !== index ? <Select.Option key={i} value={i}>任务{i + 1}</Select.Option> : null)}
                    </Select>
                  </Space>
                  <Button size="small" type="primary" onClick={handleSave}>保存</Button>
                </Space>
              ) : (
                <Space>
                  <span style={{ fontWeight: 600 }}>{index + 1}.</span>
                  <Tag color={typeConfig.color}>{typeConfig.label}</Tag>
                  <span>{task.title || '(未命名)'}</span>
                  {task.dependencies.length > 0 && (
                    <span style={{ fontSize: 12, color: '#999' }}>
                      前置：{task.dependencies.map(d => `任务${d + 1}`).join(', ')}
                    </span>
                  )}
                </Space>
              )}
            </List.Item>
          );
        }}
      />
      <Space style={{ marginTop: 16 }}>
        <Button icon={<PlusOutlined />} onClick={handleAdd}>新增任务</Button>
        <Button type="primary" icon={<CheckCircleOutlined />} onClick={onConfirm} loading={loading}>
          确认方案
        </Button>
        <Button onClick={onRegenerate}>重新生成</Button>
      </Space>
    </div>
  );
};

export default TaskSplitPanel;
