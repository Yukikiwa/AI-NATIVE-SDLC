/**
 * Requirement Store - Valtio state management for requirements
 */
import { proxy } from 'valtio';
import type { Requirement } from '@/types';
import { requirement as requirementApi } from '@/services/api';

interface RequirementState {
  currentRequirement: Requirement | null;
  requirements: Requirement[];
  clarifyList: Requirement[];
  executeList: Requirement[];
  loading: boolean;
  total: number;
}

export const requirementStore = proxy<RequirementState>({
  currentRequirement: null,
  requirements: [],
  clarifyList: [],
  executeList: [],
  loading: false,
  total: 0,
});

export const requirementActions = {
  setCurrentRequirement(req: Requirement | null): void {
    requirementStore.currentRequirement = req;
  },

  async fetchById(id: string): Promise<void> {
    requirementStore.loading = true;
    try {
      const req = await requirementApi.getById(id);
      requirementStore.currentRequirement = req;
    } finally {
      requirementStore.loading = false;
    }
  },

  async fetchList(params?: { page?: number; pageSize?: number; phase?: string; status?: string }): Promise<void> {
    requirementStore.loading = true;
    try {
      const result = await requirementApi.list(params);
      requirementStore.requirements = result.list;
      requirementStore.total = result.total;
    } finally {
      requirementStore.loading = false;
    }
  },

  async fetchClarifyList(): Promise<void> {
    try {
      const result = await requirementApi.listMyClarify({ page: 1, pageSize: 10 });
      requirementStore.clarifyList = result.list;
    } catch {
      requirementStore.clarifyList = [];
    }
  },

  async fetchExecuteList(): Promise<void> {
    try {
      const result = await requirementApi.listMyExecute({ page: 1, pageSize: 10 });
      requirementStore.executeList = result.list;
    } catch {
      requirementStore.executeList = [];
    }
  },

  async create(originalIdea: string): Promise<Requirement> {
    const req = await requirementApi.create({ originalIdea });
    requirementStore.requirements.unshift(req);
    return req;
  },

  async updateCurrentRequirement(): Promise<void> {
    if (!requirementStore.currentRequirement) return;
    const req = await requirementApi.getById(requirementStore.currentRequirement.id);
    requirementStore.currentRequirement = req;
  },
};
