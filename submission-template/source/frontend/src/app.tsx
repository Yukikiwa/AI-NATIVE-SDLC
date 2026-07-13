/**
 * UmiJS Runtime Configuration
 */
import { history } from 'umi';
import { authStore, authActions } from '@/stores/authStore';

// Login whitelist
const whiteList = ['/login'];

// Global runtime initialization
export function render(oldRender: () => void): void {
  const token = localStorage.getItem('sa_token');
  if (token) {
    authActions.setCurrentUser().finally(() => {
      oldRender();
    });
  } else {
    oldRender();
  }
}

// Route change hook - check login status
export function onRouteChange({ location }: { location: { pathname: string } }): void {
  const token = localStorage.getItem('sa_token');
  const currentPath = location.pathname;

  // Not logged in and not on whitelist → redirect to login
  if (!token && !whiteList.includes(currentPath)) {
    history.push('/login');
    return;
  }

  // Already logged in and on login page → redirect to dashboard
  if (token && currentPath === '/login') {
    history.push('/dashboard');
  }
}
