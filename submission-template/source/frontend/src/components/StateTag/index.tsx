/**
 * StateTag Component - Display status with colored Ant Design Tag
 */
import React from 'react';
import { Tag } from 'antd';
import type { RequirementPhase, RequirementStatus, TaskStatus, TaskType } from '@/types';

interface StateTagProps {
  status: RequirementPhase | RequirementStatus | TaskStatus | TaskType | string;
  type?: 'phase' | 'status' | 'taskStatus' | 'taskType';
}

const phaseColors: Record<RequirementPhase, string> = {
  idea: 'default',
  clarifying: 'processing',
  structured: 'warning',
  approved: 'success',
  executing: 'processing',
  delivered: 'success',
  closed: 'default',
};

const phaseLabels: Record<RequirementPhase, string> = {
  idea: '初始想法',
  clarifying: '澄清中',
  structured: '已结构化',
  approved: '已审批',
  executing: '执行中',
  delivered: '已交付',
  closed: '已关闭',
};

const statusColors: Record<RequirementStatus, string> = {
  active: 'success',
  archived: 'default',
  cancelled: 'error',
};

const statusLabels: Record<RequirementStatus, string> = {
  active: '活跃',
  archived: '已归档',
  cancelled: '已取消',
};

const taskStatusColors: Record<TaskStatus, string> = {
  pending: 'default',
  in_progress: 'processing',
  completed: 'success',
  failed: 'error',
  skipped: 'warning',
};

const taskStatusLabels: Record<TaskStatus, string> = {
  pending: '待执行',
  in_progress: '执行中',
  completed: '已完成',
  failed: '失败',
  skipped: '已跳过',
};

const taskTypeColors: Record<TaskType, string> = {
  analysis: 'blue',
  coding: 'green',
  testing: 'orange',
  documentation: 'purple',
  review: 'cyan',
};

const taskTypeLabels: Record<TaskType, string> = {
  analysis: '分析',
  coding: '编码',
  testing: '测试',
  documentation: '文档',
  review: '评审',
};

const StateTag: React.FC<StateTagProps> = ({ status, type = 'phase' }) => {
  let color = 'default';
  let label = status;

  if (type === 'phase' && status in phaseColors) {
    color = phaseColors[status as RequirementPhase];
    label = phaseLabels[status as RequirementPhase];
  } else if (type === 'status' && status in statusColors) {
    color = statusColors[status as RequirementStatus];
    label = statusLabels[status as RequirementStatus];
  } else if (type === 'taskStatus' && status in taskStatusColors) {
    color = taskStatusColors[status as TaskStatus];
    label = taskStatusLabels[status as TaskStatus];
  } else if (type === 'taskType' && status in taskTypeColors) {
    color = taskTypeColors[status as TaskType];
    label = taskTypeLabels[status as TaskType];
  }

  return <Tag color={color}>{label}</Tag>;
};

export default StateTag;
