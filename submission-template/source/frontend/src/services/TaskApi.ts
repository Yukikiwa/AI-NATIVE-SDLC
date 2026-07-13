/**
 * Task API - 任务相关接口
 */
import { request } from './api';

export const splitAndConfirm = (data: any) =>
  request<any[]>('/tasks/split', { method: 'POST', body: JSON.stringify(data) });

export const listByRequirementId = (requirementId: number) =>
  request<any[]>(`/tasks/requirement/${requirementId}`, { method: 'GET' });

export const updateTask = (id: number, data: any) =>
  request<any>(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) });

export const deleteTask = (id: number) =>
  request<void>(`/tasks/${id}`, { method: 'DELETE' });

export const startTask = (id: number) =>
  request<any>(`/tasks/${id}/start`, { method: 'POST' });

export const approveTask = (id: number) =>
  request<any>(`/tasks/${id}/approve`, { method: 'POST' });

export const rejectTask = (id: number) =>
  request<any>(`/tasks/${id}/reject`, { method: 'POST' });
