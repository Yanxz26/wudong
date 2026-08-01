import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Input, Button, Card, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useAuthStore } from '@store/useAuthStore';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: { username: string; password: string }) => {
    setLoading(true);
    try {
      // 模拟登录（实际调用平台统一登录接口）
      const mockUser = {
        id: 1,
        name: values.username === 'admin' ? '平台管理员' : '商家张三',
        phone: '13800000000',
        role: (values.username === 'admin' ? 'admin' : 'merchant') as 'admin' | 'merchant',
      };
      const mockToken = 'mock-jwt-token-' + Date.now();
      login(mockUser, mockToken);
      message.success('登录成功');
      navigate(mockUser.role === 'admin' ? '/admin/homestay-audit' : '/merchant/homestay');
    } catch {
      message.error('登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      minHeight: '100vh', background: 'linear-gradient(135deg, #1F5FA8 0%, #3A7BC8 100%)',
    }}>
      <Card style={{ width: 400, borderRadius: 12, boxShadow: '0 8px 32px rgba(0,0,0,0.15)' }}
        title={<div style={{ textAlign: 'center', fontSize: 22, color: '#1F5FA8' }}>🏠 乌东文旅管理后台</div>}>
        <Form onFinish={onFinish} size="large">
          <Form.Item name="username" rules={[{ required: true, message: '请输入用户名' }]}>
            <Input prefix={<UserOutlined />} placeholder="用户名 (admin/merchant)" />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="密码" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading}>
              登录
            </Button>
          </Form.Item>
        </Form>
        <div style={{ textAlign: 'center', color: '#8c8c8c', fontSize: 12 }}>
          提示: 输入admin登录管理员 / 其他账号登录商家
        </div>
      </Card>
    </div>
  );
};

export default LoginPage;
