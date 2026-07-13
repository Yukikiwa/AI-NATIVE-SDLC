import React from 'react';
import { Layout, Menu, Avatar, Dropdown, Space, message } from 'antd';
import { Outlet, history, useLocation } from 'umi';
import {
  DesktopOutlined,
  SafetyCertificateOutlined,
  BookOutlined,
  SettingOutlined,
  UserOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { authStore, authActions } from '@/stores/authStore';

const { Sider, Content, Header } = Layout;

const menuItems = [
  { key: '/dashboard', icon: <DesktopOutlined />, label: '工作台' },
  { key: '/evidence', icon: <SafetyCertificateOutlined />, label: '证据中心' },
  { key: '/knowledge', icon: <BookOutlined />, label: '知识库' },
  { key: '/settings', icon: <SettingOutlined />, label: '用户设置' },
];

const BasicLayout: React.FC = () => {
  const location = useLocation();
  const user = authStore.currentUser;

  // If on login page, just render the outlet without layout
  if (location.pathname === '/login') {
    return <Outlet />;
  }

  // 获取当前路径的第一个段作为选中 key
  const pathSnippets = location.pathname.split('/').filter((i: string) => i);
  const selectedKey = '/' + (pathSnippets[0] || 'dashboard');

  const handleMenuClick = ({ key }: { key: string }) => {
    history.push(key);
  };

  const userMenuItems = [
    {
      key: 'info',
      icon: <UserOutlined />,
      label: user?.displayName || user?.username || '用户',
      disabled: true,
    },
    { type: 'divider' as const },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '用户设置',
      onClick: () => history.push('/settings'),
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: () => {
        authActions.logout().then(() => {
          message.success('已退出登录');
          history.push('/login');
        });
      },
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={200} style={{ background: '#fff', borderRight: '1px solid #E5E5E5' }}>
        <div
          style={{
            height: 48,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderBottom: '1px solid #E5E5E5',
            fontWeight: 600,
            fontSize: 16,
            color: '#059669',
            cursor: 'pointer',
          }}
          onClick={() => history.push('/dashboard')}
        >
          AgentSDLC Ops
        </div>
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={handleMenuClick}
          style={{ borderRight: 0 }}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            background: '#fff',
            padding: '0 24px',
            borderBottom: '1px solid #E5E5E5',
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
          }}
        >
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <Space style={{ cursor: 'pointer' }}>
              <Avatar size="small" icon={<UserOutlined />} style={{ backgroundColor: '#059669' }} />
              <span>{user?.displayName || user?.username || '未登录'}</span>
            </Space>
          </Dropdown>
        </Header>
        <Content style={{ margin: 24, padding: 24, background: '#fff', borderRadius: 8, minHeight: 280 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default BasicLayout;
