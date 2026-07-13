/**
 * Auth Store - Valtio state management for authentication
 */
import { proxy } from 'valtio';
import type { User } from '@/types';
import { auth, setToken, removeToken } from '@/services/api';

interface AuthState {
  token: string | null;
  currentUser: User | null;
  loading: boolean;
}

export const authStore = proxy<AuthState>({
  token: localStorage.getItem('sa_token') || null,
  currentUser: null,
  loading: false,
});

export const authActions = {
  async login(username: string, password: string): Promise<void> {
    authStore.loading = true;
    try {
      const res = await auth.login({ username, password });
      authStore.token = res.token;
      // Backend returns { token, userId, username, displayName, focus } directly
      authStore.currentUser = {
        id: String(res.userId || ''),
        username: res.username || username,
        displayName: res.displayName || username,
        role: 'admin',
        focusTag: res.focus === 'product_focus' ? 'product_focus' : res.focus === 'dev_focus' ? 'dev_focus' : 'general',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setToken(res.token);
    } finally {
      authStore.loading = false;
    }
  },

  async logout(): Promise<void> {
    try {
      await auth.logout();
    } finally {
      authStore.token = null;
      authStore.currentUser = null;
      removeToken();
    }
  },

  async setCurrentUser(): Promise<void> {
    if (!authStore.token) return;
    authStore.loading = true;
    try {
      const user = await auth.getCurrentUser();
      authStore.currentUser = user;
    } catch {
      authStore.token = null;
      authStore.currentUser = null;
      removeToken();
    } finally {
      authStore.loading = false;
    }
  },

  clearAuth(): void {
    authStore.token = null;
    authStore.currentUser = null;
    removeToken();
  },
};
