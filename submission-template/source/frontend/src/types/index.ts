// ============================================================
// TypeScript Type Definitions - aligned with backend DTOs
// ============================================================

// ---------- User ----------
export interface User {
  id: string;
  username: string;
  displayName: string;
  role: 'product' | 'dev' | 'admin';
  focusTag: 'product_focus' | 'dev_focus' | 'general';
  createdAt: string;
  updatedAt: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  displayName: string;
  focusTag: 'product_focus' | 'dev_focus' | 'general';
}

export interface LoginResponse {
  token: string;
  user: User;
}

// ---------- Requirement ----------
export type RequirementPhase =
  | 'idea'
  | 'clarifying'
  | 'structured'
  | 'approved'
  | 'executing'
  | 'delivered'
  | 'closed';

export type RequirementStatus = 'active' | 'archived' | 'cancelled';

export interface Requirement {
  id: string;
  title: string;
  originalIdea: string;
  structuredContent: string | null;
  phase: RequirementPhase;
  status: RequirementStatus;
  creatorId: string;
  creatorName: string;
  executorId: string | null;
  executorName: string | null;
  ruleId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRequirementRequest {
  originalIdea: string;
}

export interface UpdateRequirementRequest {
  title?: string;
  structuredContent?: string;
  executorId?: string;
}

// ---------- Rule ----------
export type RuleTemplate = 'conservative' | 'standard' | 'aggressive';

export interface Rule {
  id: string;
  name: string;
  template: RuleTemplate;
  requirementId: string;
  config: Record<string, unknown>;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrUpdateRuleRequest {
  requirementId: string;
  template: RuleTemplate;
  config?: Record<string, unknown>;
  customRules?: string;
}

export interface RuleTemplateInfo {
  template: RuleTemplate;
  name: string;
  description: string;
  defaultConfig: Record<string, unknown>;
}

// ---------- Task ----------
export type TaskType = 'analysis' | 'coding' | 'testing' | 'documentation' | 'review';
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'failed' | 'skipped';

export interface TaskDependency {
  taskId: string;
  dependsOn: string;
}

export interface Task {
  id: string;
  requirementId: string;
  title: string;
  description: string;
  taskType: TaskType;
  status: TaskStatus;
  orderIndex: number;
  dependencies: TaskDependency[];
  aiOutput: string | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SplitTaskRequest {
  requirementId: string;
  tasks: Omit<Task, 'id' | 'requirementId' | 'status' | 'aiOutput' | 'startedAt' | 'completedAt' | 'createdAt' | 'updatedAt'>[];
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  taskType?: TaskType;
  orderIndex?: number;
  dependencies?: TaskDependency[];
}

// ---------- Conversation ----------
export type ConversationRole = 'user' | 'assistant' | 'system';
export type ConversationStatus = 'active' | 'closed';

export interface ConversationMessage {
  id: string;
  role: ConversationRole;
  content: string;
  approvalPoint: boolean;
  createdAt: string;
}

export interface AiConversation {
  id: string;
  requirementId: string;
  contextType: string;
  contextId: string | null;
  status: ConversationStatus;
  messages: ConversationMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateConversationRequest {
  requirementId: string;
  contextType: string;
  contextId?: string;
}

export interface AppendMessageRequest {
  role: ConversationRole;
  content: string;
  approvalPoint?: boolean;
}

// ---------- Evidence ----------
export type EvidenceCategory = 'requirement_trace' | 'execution_process' | 'verification_result' | 'release_decision';

export interface EvidenceItem {
  category: EvidenceCategory;
  title: string;
  content: string;
  status: 'pending' | 'completed' | 'failed';
}

export interface EvidencePack {
  id: string;
  requirementId: string;
  requirementTitle: string;
  traces: EvidenceItem[];
  executionLogs: EvidenceItem[];
  verificationResults: EvidenceItem[];
  releaseDecision: EvidenceItem | null;
  overallStatus: 'incomplete' | 'complete' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

export interface ReviewEvidenceRequest {
  evidenceId: string;
  decision: 'approved' | 'rejected' | 'need_more';
  comment: string;
}

// ---------- Knowledge ----------
export type KnowledgeType = 'lesson' | 'pattern' | 'template' | 'rule';

export interface Knowledge {
  id: string;
  title: string;
  type: KnowledgeType;
  content: string;
  sourceRequirementId: string | null;
  sourceRequirementTitle: string | null;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateKnowledgeRequest {
  title: string;
  type: KnowledgeType;
  content: string;
  sourceRequirementId?: string;
}

export interface UpdateKnowledgeRequest {
  title?: string;
  type?: KnowledgeType;
  content?: string;
  published?: boolean;
}

// ---------- API Response ----------
export interface Result<T> {
  code: number;
  message: string;
  data: T;
}

export interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}
