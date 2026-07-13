/**
 * Task Store - Valtio state management for tasks
 */
import { proxy } from 'valtio';
import type { Task } from '@/types';
import { task as taskApi } from '@/services/api';

interface TaskState {
  tasks: Task[];
  currentTask: Task | null;
  loading: boolean;
}

export const taskStore = proxy<TaskState>({
  tasks: [],
  currentTask: null,
  loading: false,
});

export const taskActions = {
  setCurrentTask(task: Task | null): void {
    taskStore.currentTask = task;
  },

  async fetchByRequirementId(requirementId: string): Promise<void> {
    taskStore.loading = true;
    try {
      const tasks = await taskApi.listByRequirementId(requirementId);
      taskStore.tasks = tasks;
    } finally {
      taskStore.loading = false;
    }
  },

  async updateTask(id: string, data: Partial<Task>): Promise<void> {
    const updated = await taskApi.update(id, data);
    const index = taskStore.tasks.findIndex((t) => t.id === id);
    if (index >= 0) {
      taskStore.tasks[index] = updated;
    }
    if (taskStore.currentTask?.id === id) {
      taskStore.currentTask = updated;
    }
  },

  async deleteTask(id: string): Promise<void> {
    await taskApi.delete(id);
    taskStore.tasks = taskStore.tasks.filter((t) => t.id !== id);
    if (taskStore.currentTask?.id === id) {
      taskStore.currentTask = null;
    }
  },

  async startTask(id: string): Promise<void> {
    const updated = await taskApi.start(id);
    const index = taskStore.tasks.findIndex((t) => t.id === id);
    if (index >= 0) {
      taskStore.tasks[index] = updated;
    }
    if (taskStore.currentTask?.id === id) {
      taskStore.currentTask = updated;
    }
  },

  async approveTask(id: string): Promise<void> {
    const updated = await taskApi.approve(id);
    const index = taskStore.tasks.findIndex((t) => t.id === id);
    if (index >= 0) {
      taskStore.tasks[index] = updated;
    }
    if (taskStore.currentTask?.id === id) {
      taskStore.currentTask = updated;
    }
  },

  async rejectTask(id: string, reason: string): Promise<void> {
    const updated = await taskApi.reject(id, reason);
    const index = taskStore.tasks.findIndex((t) => t.id === id);
    if (index >= 0) {
      taskStore.tasks[index] = updated;
    }
    if (taskStore.currentTask?.id === id) {
      taskStore.currentTask = updated;
    }
  },

  clearTasks(): void {
    taskStore.tasks = [];
    taskStore.currentTask = null;
  },
};
