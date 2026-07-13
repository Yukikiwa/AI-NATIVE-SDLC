/**
 * Backend REST API Service Layer
 * Unified request interceptor with Sa-Token, unified response handling (Result<T> unwrap)
 */
import type {
  Result,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  User,
  Requirement,
  CreateRequirementRequest,
  UpdateRequirementRequest,
  Rule,
  CreateOrUpdateRuleRequest,
  RuleTemplateInfo,
  Task,
  SplitTaskRequest,
  UpdateTaskRequest,
  AiConversation,
  CreateConversationRequest,
  AppendMessageRequest,
  ConversationMessage,
  EvidencePack,
  ReviewEvidenceRequest,
  Knowledge,
  CreateKnowledgeRequest,
  UpdateKnowledgeRequest,
  PageResult,
} from '@/types';

// ==================== Base Request ====================

const BASE_URL = '/api';

function getToken(): string | null {
  return localStorage.getItem('sa_token');
}

function setToken(token: string): void {
  localStorage.setItem('sa_token', token);
}

function removeToken(): void {
  localStorage.removeItem('sa_token');
}

export async function request<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = token;
  }

  const response = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    if (response.status === 401) {
      removeToken();
      window.location.hash = '#/login';
      throw new Error('登录已过期，请重新登录');
    }
    throw new Error(`请求失败: ${response.status} ${response.statusText}`);
  }

  const result: Result<T> = await response.json();

  if (result.code !== 200 && result.code !== 0) {
    throw new Error(result.message || '请求失败');
  }

  return result.data;
}

// ==================== Auth Module ====================

export const auth = {
  login(data: LoginRequest): Promise<LoginResponse> {
    return request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }).then((res) => {
      setToken(res.token);
      return res;
    });
  },

  register(data: RegisterRequest): Promise<User> {
    return request<User>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  logout(): Promise<void> {
    return request<void>('/auth/logout', {
      method: 'POST',
    }).finally(() => {
      removeToken();
    });
  },

  getCurrentUser(): Promise<User> {
    return request<any>('/auth/current').then((res: any) => ({
      id: String(res.id || ''),
      username: res.username || '',
      displayName: res.displayName || res.username || '',
      role: 'admin',
      focusTag: res.focus === 'product_focus' ? 'product_focus' : res.focus === 'dev_focus' ? 'dev_focus' : 'general',
      createdAt: res.createdAt || new Date().toISOString(),
      updatedAt: res.updatedAt || new Date().toISOString(),
    }));
  },
};

// ==================== Requirement Module ====================

export const requirement = {
  create(data: CreateRequirementRequest): Promise<Requirement> {
    return request<Requirement>('/requirements', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  list(params?: { page?: number; pageSize?: number; phase?: string; status?: string }): Promise<PageResult<Requirement>> {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.pageSize) query.set('pageSize', String(params.pageSize));
    if (params?.phase) query.set('phase', params.phase);
    if (params?.status) query.set('status', params.status);
    const qs = query.toString();
    return request<PageResult<Requirement>>(`/requirements${qs ? `?${qs}` : ''}`);
  },

  getById(id: string): Promise<Requirement> {
    return request<Requirement>(`/requirements/${id}`);
  },

  update(id: string, data: UpdateRequirementRequest): Promise<Requirement> {
    return request<Requirement>(`/requirements/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  startClarify(id: string): Promise<Requirement> {
    return request<Requirement>(`/requirements/${id}/clarify`, {
      method: 'POST',
    });
  },

  confirmStructure(id: string, structuredContent: string): Promise<Requirement> {
    return request<Requirement>(`/requirements/${id}/confirm-structure`, {
      method: 'POST',
      body: JSON.stringify({ structuredContent }),
    });
  },

  approve(id: string): Promise<Requirement> {
    return request<Requirement>(`/requirements/${id}/approve`, {
      method: 'POST',
    });
  },

  assignExecutor(id: string, executorId: string): Promise<Requirement> {
    return request<Requirement>(`/requirements/${id}/assign-executor?executorId=${executorId}`, {
      method: 'POST',
    });
  },

  listMyClarify(params?: { page?: number; pageSize?: number }): Promise<PageResult<Requirement>> {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.pageSize) query.set('pageSize', String(params.pageSize));
    const qs = query.toString();
    return request<PageResult<Requirement>>(`/requirements/my-clarify${qs ? `?${qs}` : ''}`);
  },

  listMyExecute(params?: { page?: number; pageSize?: number }): Promise<PageResult<Requirement>> {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.pageSize) query.set('pageSize', String(params.pageSize));
    const qs = query.toString();
    return request<PageResult<Requirement>>(`/requirements/my-execute${qs ? `?${qs}` : ''}`);
  },
};

// ==================== Rule Module ====================

export const rule = {
  listTemplates(): Promise<RuleTemplateInfo[]> {
    return request<RuleTemplateInfo[]>('/rules/templates');
  },

  createOrUpdate(data: CreateOrUpdateRuleRequest): Promise<Rule> {
    return request<Rule>('/rules', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  activate(ruleId: string): Promise<Rule> {
    return request<Rule>(`/rules/${ruleId}/activate`, {
      method: 'POST',
    });
  },

  getByRequirementId(requirementId: string): Promise<Rule | null> {
    return request<Rule | null>(`/rules/requirement/${requirementId}`);
  },
};

// ==================== Task Module ====================

export const task = {
  splitAndConfirm(data: SplitTaskRequest): Promise<Task[]> {
    return request<Task[]>('/tasks/split', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  listByRequirementId(requirementId: string): Promise<Task[]> {
    return request<Task[]>(`/tasks/requirement/${requirementId}`);
  },

  update(id: string, data: UpdateTaskRequest): Promise<Task> {
    return request<Task>(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  delete(id: string): Promise<void> {
    return request<void>(`/tasks/${id}`, {
      method: 'DELETE',
    });
  },

  start(id: string): Promise<Task> {
    return request<Task>(`/tasks/${id}/start`, {
      method: 'POST',
    });
  },

  approve(id: string): Promise<Task> {
    return request<Task>(`/tasks/${id}/approve`, {
      method: 'POST',
    });
  },

  reject(id: string, reason: string): Promise<Task> {
    return request<Task>(`/tasks/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },
};

// ==================== Conversation Module ====================

export const conversation = {
  create(data: CreateConversationRequest): Promise<AiConversation> {
    return request<AiConversation>('/conversations', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getById(id: string): Promise<AiConversation> {
    return request<AiConversation>(`/conversations/${id}`);
  },

  appendMessage(conversationId: string, data: AppendMessageRequest): Promise<ConversationMessage> {
    return request<ConversationMessage>(`/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  close(conversationId: string): Promise<AiConversation> {
    return request<AiConversation>(`/conversations/${conversationId}/close`, {
      method: 'POST',
    });
  },

  listByContext(requirementId: string, contextType?: string): Promise<AiConversation[]> {
    const query = new URLSearchParams();
    query.set('requirementId', requirementId);
    if (contextType) query.set('contextType', contextType);
    return request<AiConversation[]>(`/conversations?${query.toString()}`);
  },
};

// ==================== Evidence Module ====================

export const evidence = {
  getById(id: string): Promise<EvidencePack> {
    return request<EvidencePack>(`/evidence/${id}`);
  },

  getByRequirementId(requirementId: string): Promise<EvidencePack> {
    return request<EvidencePack>(`/evidence/requirement/${requirementId}`);
  },

  generate(requirementId: string): Promise<EvidencePack> {
    return request<EvidencePack>(`/evidence/requirement/${requirementId}/generate`, {
      method: 'POST',
    });
  },

  review(id: string, data: ReviewEvidenceRequest): Promise<EvidencePack> {
    return request<EvidencePack>(`/evidence/${id}/review`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  list(params?: { page?: number; pageSize?: number; status?: string }): Promise<PageResult<EvidencePack>> {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.pageSize) query.set('pageSize', String(params.pageSize));
    if (params?.status) query.set('status', params.status);
    const qs = query.toString();
    return request<PageResult<EvidencePack>>(`/evidence${qs ? `?${qs}` : ''}`);
  },
};

// ==================== Knowledge Module ====================

export const knowledge = {
  list(params?: { page?: number; pageSize?: number; type?: string; keyword?: string }): Promise<PageResult<Knowledge>> {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.pageSize) query.set('pageSize', String(params.pageSize));
    if (params?.type) query.set('type', params.type);
    if (params?.keyword) query.set('keyword', params.keyword);
    const qs = query.toString();
    return request<PageResult<Knowledge>>(`/knowledge${qs ? `?${qs}` : ''}`);
  },

  create(data: CreateKnowledgeRequest): Promise<Knowledge> {
    return request<Knowledge>('/knowledge', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getById(id: string): Promise<Knowledge> {
    return request<Knowledge>(`/knowledge/${id}`);
  },

  update(id: string, data: UpdateKnowledgeRequest): Promise<Knowledge> {
    return request<Knowledge>(`/knowledge/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  publish(id: string): Promise<Knowledge> {
    return request<Knowledge>(`/knowledge/${id}/publish`, {
      method: 'POST',
    });
  },
};

export { getToken, setToken, removeToken };

// ==================== Flat exports for pages ====================

// Auth
export const login = (data: any) => auth.login(data);
export const register = (data: any) => auth.register(data);
export const logout = () => auth.logout();
export const getCurrentUser = () => auth.getCurrentUser();

// Requirement
export const createRequirement = (data: any) => requirement.create(data);
export const getRequirement = (id: number) => requirement.getById(id);
export const listRequirements = (params?: any) => requirement.list(params);
export const updateRequirement = (id: number, data: any) => requirement.update(id, data);
export const startClarify = (id: number) => requirement.startClarify(id);
export const confirmStructure = (id: number, data: any) => requirement.confirmStructure(id, data);
export const approve = (id: number) => requirement.approve(id);
export const assignExecutor = (id: number, executorId: number) => requirement.assignExecutor(id, executorId);
export const listMyClarify = () => requirement.listMyClarify();
export const listMyExecute = () => requirement.listMyExecute();

// Evidence
export const listEvidence = () => evidence.list();
export const getEvidenceById = (id: number) => evidence.getById(String(id));
export const getEvidenceByReqId = (reqId: number) => evidence.getByRequirementId(String(reqId));
export const generateEvidence = (reqId: number) => evidence.generate(String(reqId));
export const reviewEvidence = (id: number, data: any) => evidence.review(String(id), data);

// Knowledge
export const listKnowledge = (type?: string, keyword?: string) => knowledge.list({ type, keyword });
export const createKnowledge = (data: any) => knowledge.create(data);
export const getKnowledgeById = (id: number) => knowledge.getById(id);
