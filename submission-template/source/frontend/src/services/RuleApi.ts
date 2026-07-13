/**
 * Rule API - 规则相关接口
 */
import { request } from './api';

export const listTemplates = () => request<any[]>('/rules/templates', { method: 'GET' });

export const getByRequirementId = (requirementId: number) =>
  request<any>(`/rules/requirement/${requirementId}`, { method: 'GET' });

export const createOrUpdateRule = (data: any) =>
  request<any>('/rules', { method: 'POST', body: JSON.stringify(data) });

export const activate = (id: number) =>
  request<any>(`/rules/${id}/activate`, { method: 'POST' });
