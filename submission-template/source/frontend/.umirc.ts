import { defineConfig } from 'umi';

export default defineConfig({
  hash: true,
  history: { type: 'hash' },
  proxy: {
    '/api': {
      target: 'http://localhost:8085',
      changeOrigin: true,
    },
  },
  routes: [
    {
      path: '/login',
      component: '@/pages/Login',
    },
    {
      path: '/dashboard',
      component: '@/pages/Dashboard',
      wrappers: ['@/layouts/index'],
    },
    {
      path: '/requirement/:id',
      component: '@/pages/Requirement/Detail',
      wrappers: ['@/layouts/index'],
    },
    {
      path: '/task/:id',
      component: '@/pages/TaskExecution',
      wrappers: ['@/layouts/index'],
    },
    {
      path: '/evidence',
      component: '@/pages/Evidence/List',
      wrappers: ['@/layouts/index'],
    },
    {
      path: '/evidence/:id',
      component: '@/pages/Evidence/Detail',
      wrappers: ['@/layouts/index'],
    },
    {
      path: '/knowledge',
      component: '@/pages/Knowledge',
      wrappers: ['@/layouts/index'],
    },
    {
      path: '/settings',
      component: '@/pages/Settings',
      wrappers: ['@/layouts/index'],
    },
    {
      path: '/',
      redirect: '/dashboard',
    },
  ],
  npmClient: 'pnpm',
});
