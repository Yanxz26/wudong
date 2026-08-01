import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { Layout, Menu, Button, Space, Dropdown, Avatar } from 'antd';
import type { MenuProps } from 'antd';
import { HomeOutlined, HeartOutlined, ShoppingCartOutlined, UserOutlined } from '@ant-design/icons';
import { useAuthStore } from '@store/useAuthStore';

const { Header, Content, Footer } = Layout;

const MainLayout: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const userMenuItems: MenuProps['items'] = user
    ? [
        { key: 'orders', label: '我的订单', icon: <ShoppingCartOutlined />, onClick: () => navigate('/user/orders') },
        { key: 'collections', label: '我的收藏', icon: <HeartOutlined />, onClick: () => navigate('/user/collections') },
        { type: 'divider' },
        { key: 'logout', label: '退出登录', danger: true, onClick: logout },
      ]
    : [
        { key: 'collections', label: '我的收藏', icon: <HeartOutlined />, onClick: () => navigate('/user/collections') },
        { type: 'divider' },
        { key: 'login', label: '去登录', onClick: () => navigate('/login') },
      ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{
        background: '#fff',
        padding: '0 48px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid #f0f0f0',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        {/* Logo + 导航 */}
        <Space size={32}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
            <span style={{ fontSize: 24 }}>🏠</span>
            <span style={{ fontSize: 20, fontWeight: 'bold', color: '#1F5FA8' }}>乌东文旅</span>
          </Link>
          <Menu
            mode="horizontal"
            style={{ border: 'none' }}
            items={[
              { key: 'home', icon: <HomeOutlined />, label: '民宿列表' },
            ]}
            onClick={({ key }) => key === 'home' && navigate('/')}
            selectedKeys={[]}
          />
        </Space>

        {/* 用户区域 */}
        <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
          <Button type="text" icon={<Avatar size="small" icon={<UserOutlined />} />}>
            {user?.name || '游客'}
          </Button>
        </Dropdown>
      </Header>

      <Content style={{ flex: 1 }}>
        <Outlet />
      </Content>

      <Footer style={{ textAlign: 'center', background: '#fafafa', color: '#8c8c8c' }}>
        乌东文旅 © 2024 — 贵州苗寨民宿预订平台 | 住模块
      </Footer>
    </Layout>
  );
};

export default MainLayout;
