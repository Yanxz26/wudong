import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Button, Dropdown, Avatar, theme, Breadcrumb, Badge, Space } from 'antd';
import type { MenuProps } from 'antd';
import {
  HomeOutlined,
  AppstoreOutlined,
  CalendarOutlined,
  ShoppingCartOutlined,
  StarOutlined,
  BarChartOutlined,
  AuditOutlined,
  LogoutOutlined,
  UserOutlined,
  TeamOutlined,
  BellOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '@store/useAuthStore';

const { Header, Sider, Content } = Layout;

// ========== 菜单配置 ==========
const merchantMenuItems: MenuProps['items'] = [
  { key: '/merchant', type: 'group', label: '商家工作台' },
  { key: '/merchant/homestay', icon: <HomeOutlined />, label: '民宿管理' },
  { key: '/merchant/room-type', icon: <AppstoreOutlined />, label: '房型管理' },
  { key: '/merchant/calendar', icon: <CalendarOutlined />, label: '房态日历' },
  { key: '/merchant/orders', icon: <ShoppingCartOutlined />, label: '订单管理' },
  { key: '/merchant/reviews', icon: <StarOutlined />, label: '评价管理' },
  { key: '/merchant/stats', icon: <BarChartOutlined />, label: '数据统计' },
];

const adminMenuItems: MenuProps['items'] = [
  { key: '/admin', type: 'group', label: '平台管理中心' },
  { key: '/admin/homestay-audit', icon: <AuditOutlined />, label: '民宿审核' },
  { key: '/admin/reviews', icon: <StarOutlined />, label: '评价管理' },
  { key: '/admin/admins', icon: <TeamOutlined />, label: '管理员管理' },
  { key: '/admin/stats', icon: <BarChartOutlined />, label: '全局统计' },
];

// ========== 面包屑映射 ==========
const breadcrumbMap: Record<string, string> = {
  '/merchant': '商家后台',
  '/merchant/homestay': '民宿管理',
  '/merchant/room-type': '房型管理',
  '/merchant/calendar': '房态日历',
  '/merchant/orders': '订单管理',
  '/merchant/reviews': '评价管理',
  '/merchant/stats': '数据统计',
  '/admin': '平台管理',
  '/admin/homestay-audit': '民宿审核',
  '/admin/reviews': '评价管理',
  '/admin/admins': '管理员管理',
  '/admin/stats': '全局统计',
};

const AdminLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const { token: { colorBgContainer } } = theme.useToken();

  const isAdmin = user?.role === 'admin';
  const menuItems = isAdmin ? adminMenuItems : merchantMenuItems;

  // 面包屑
  const pathSnippets = location.pathname.split('/').filter(i => i);
  const breadcrumbItems = [
    { title: <><HomeOutlined /> 首页</>, onClick: () => navigate('/') },
    ...pathSnippets.map((_, index) => {
      const url = `/${pathSnippets.slice(0, index + 1).join('/')}`;
      return { title: <span>{breadcrumbMap[url] || url}</span> };
    }),
  ];

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => navigate(key);
  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* ========== 侧边栏 ========== */}
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        width={240}
        style={{
          background: 'linear-gradient(180deg, #0a1628 0%, #001529 40%, #001020 100%)',
          borderRight: 'none',
        }}
        trigger={null}
      >
        {/* Logo */}
        <div style={{
          height: 72,
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'flex-start',
          padding: collapsed ? 0 : '0 20px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          gap: 12,
        }}>
          <div style={{
            width: 40, height: 40,
            background: 'linear-gradient(135deg, #1F5FA8, #3A7BC8)',
            borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 20, flexShrink: 0,
            boxShadow: '0 4px 12px rgba(31,95,168,0.35)',
          }}>
            🏠
          </div>
          {!collapsed && (
            <div>
              <div style={{ color: '#fff', fontSize: 16, fontWeight: 700, lineHeight: 1.2, letterSpacing: 0.5 }}>
                乌东文旅
              </div>
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, letterSpacing: 1 }}>
                住模块 · 管理后台
              </div>
            </div>
          )}
        </div>

        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          defaultOpenKeys={[isAdmin ? '/admin' : '/merchant']}
          items={menuItems}
          onClick={handleMenuClick}
          style={{
            background: 'transparent',
            borderRight: 0,
            marginTop: 8,
            fontSize: 13,
          }}
        />

        {/* 底部折叠按钮 */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          padding: '12px 16px',
          borderTop: '1px solid rgba(255,255,255,0.06)',
          textAlign: 'center',
        }}>
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ color: 'rgba(255,255,255,0.45)', fontSize: 16 }}
          />
        </div>
      </Sider>

      {/* ========== 右侧主体 ========== */}
      <Layout>
        <Header style={{
          background: '#fff',
          padding: '0 28px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          height: 56,
          lineHeight: '56px',
          borderBottom: '1px solid #f0f0f0',
          boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
          zIndex: 10,
        }}>
          {/* 左侧：面包屑 */}
          <Breadcrumb items={breadcrumbItems} style={{ fontSize: 13 }} />

          {/* 右侧：通知 + 用户 */}
          <Space size={20}>
            <Badge dot offset={[-2, 2]}>
              <BellOutlined style={{ fontSize: 18, color: '#8c8c8c', cursor: 'pointer' }} />
            </Badge>

            <Dropdown menu={{
              items: [
                {
                  key: 'info',
                  label: (
                    <div style={{ padding: '4px 0' }}>
                      <div style={{ fontWeight: 600 }}>{user?.name || '管理员'}</div>
                      <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                        {isAdmin ? '平台管理员' : '商家'}
                      </div>
                    </div>
                  ),
                  disabled: true,
                },
                { type: 'divider' },
                { key: 'settings', icon: <SettingOutlined />, label: '个人设置' },
                { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', danger: true },
              ],
              onClick: ({ key }) => {
                if (key === 'logout') handleLogout();
              },
            }} placement="bottomRight">
              <Space style={{ cursor: 'pointer' }}>
                <Avatar size={34} icon={<UserOutlined />}
                  style={{ background: 'linear-gradient(135deg, #1F5FA8, #3A7BC8)', flexShrink: 0 }} />
                <span style={{ fontSize: 13, fontWeight: 500, color: '#1a1a2e' }}>
                  {user?.name || '管理员'}
                </span>
              </Space>
            </Dropdown>
          </Space>
        </Header>

        {/* 内容区 */}
        <Content style={{ margin: 20 }}>
          <div style={{
            background: '#fff',
            borderRadius: 16,
            padding: 24,
            minHeight: 'calc(100vh - 136px)',
            boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
          }}>
            <Outlet />
          </div>
        </Content>

        {/* 页脚 */}
        <div style={{
          textAlign: 'center',
          padding: '0 0 16px',
          color: '#bfbfbf',
          fontSize: 12,
        }}>
          乌东文旅 © 2024 — 住宿预订管理平台
        </div>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
