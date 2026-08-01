import React, { useEffect, useState } from 'react';
import { Table, Tag, Button, Empty, Tabs, Spin, Card, Statistic, Row, Col, Space, message, Modal, Descriptions } from 'antd';
import { ShoppingCartOutlined, ClockCircleOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@store/useAuthStore';
import request from '@utils/request';

interface OrderItem {
  orderId: number;
  orderSn: string;
  userId: number;
  totalAmount: number;
  status: string;
  createdAt: string;
  bizDetail?: {
    homestayId?: number;
    roomTypeId?: number;
    checkIn?: string;
    checkOut?: string;
    guestCount?: number;
    guestInfo?: { name: string; phone: string; idCard?: string };
  };
}

const statusMap: Record<string, { color: string; text: string; icon: React.ReactNode }> = {
  pending: { color: 'orange', text: '待支付', icon: <ClockCircleOutlined /> },
  paid: { color: 'blue', text: '已支付', icon: <CheckCircleOutlined /> },
  checkin: { color: 'green', text: '已入住', icon: <CheckCircleOutlined /> },
  completed: { color: 'default', text: '已完成', icon: <CheckCircleOutlined /> },
  cancelled: { color: 'red', text: '已取消', icon: <CloseCircleOutlined /> },
  refund: { color: 'red', text: '退款中', icon: <CloseCircleOutlined /> },
};

const MyOrders: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);

  const userId = user?.id || 1;

  useEffect(() => {
    fetchOrders();
  }, [userId]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      // 查询用户订单（通过内部接口）
      const result = await request.get<any, { list: OrderItem[]; total: number }>('/internal/user-orders', {
        params: { userId, page: 1, pageSize: 100 },
      });
      setOrders(result.list || []);
    } catch {
      // 降级：从 localStorage 读取本地生成的订单
      try {
        const local = localStorage.getItem('wudong_local_orders');
        if (local) {
          const parsed = JSON.parse(local);
          setOrders(Array.isArray(parsed) ? parsed.filter((o: any) => o.userId === userId) : []);
        }
      } catch { setOrders([]); }
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = activeTab === 'all'
    ? orders
    : orders.filter(o => o.status === activeTab);

  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    completed: orders.filter(o => o.status === 'completed' || o.status === 'checkin').length,
    totalAmount: orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + (o.totalAmount || 0), 0),
  };

  const columns = [
    { title: '订单号', dataIndex: 'orderSn', width: 180, ellipsis: true,
      render: (v: string) => <span style={{ fontSize: 12, fontFamily: 'monospace' }}>{v}</span> },
    {
      title: '入住/离店', width: 180,
      render: (_: any, r: OrderItem) => r.bizDetail
        ? `${r.bizDetail.checkIn || '-'} ~ ${r.bizDetail.checkOut || '-'}`
        : '-',
    },
    { title: '住客', width: 80, render: (_: any, r: OrderItem) => r.bizDetail?.guestInfo?.name || '-' },
    { title: '间夜', width: 60, render: (_: any, r: OrderItem) => r.bizDetail?.guestCount ? `${r.bizDetail.guestCount}人` : '-' },
    {
      title: '金额', dataIndex: 'totalAmount', width: 100,
      render: (v: number) => <span style={{ color: '#E85D2F', fontWeight: 600 }}>¥{v || 0}</span>,
    },
    {
      title: '状态', dataIndex: 'status', width: 90,
      render: (s: string) => {
        const info = statusMap[s] || { color: 'default', text: s, icon: null };
        return <Tag color={info.color} icon={info.icon}>{info.text}</Tag>;
      },
    },
    { title: '时间', dataIndex: 'createdAt', width: 100, render: (v: string) => v?.slice(0, 10) },
    {
      title: '操作', width: 100,
      render: (_: any, record: OrderItem) => (
        <Button type="link" size="small" onClick={() => { setSelectedOrder(record); setDetailVisible(true); }}>
          查看详情
        </Button>
      ),
    },
  ];

  return (
    <div className="my-orders-page" style={{ maxWidth: 1100, margin: '32px auto', padding: '0 24px' }}>
      <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 20 }}>📋 我的住宿订单</h2>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}><Card size="small"><Statistic title="全部订单" value={stats.total} prefix={<ShoppingCartOutlined />} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="待支付" value={stats.pending} valueStyle={{ color: '#faad14' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="已完成" value={stats.completed} valueStyle={{ color: '#52c41a' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="消费总额" value={stats.totalAmount} prefix="¥" valueStyle={{ color: '#E85D2F' }} /></Card></Col>
      </Row>

      <Spin spinning={loading}>
        <Tabs activeKey={activeTab} onChange={setActiveTab}
          items={[
            { key: 'all', label: '全部' },
            { key: 'pending', label: '待支付' },
            { key: 'paid', label: '已支付' },
            { key: 'completed', label: '已完成' },
          ]} />

        <Table columns={columns} dataSource={filteredOrders} rowKey="orderId"
          pagination={false}
          locale={{ emptyText: <Empty description="暂无订单，快去预订心仪的民宿吧">
            <Button type="primary" onClick={() => navigate('/')}>浏览民宿</Button>
          </Empty> }} />

        <Modal title="订单详情" open={detailVisible} onCancel={() => setDetailVisible(false)} footer={null} width={520}>
          {selectedOrder && (
            <Descriptions column={2} bordered size="small">
              <Descriptions.Item label="订单号" span={2}>{selectedOrder.orderSn}</Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={statusMap[selectedOrder.status]?.color}>{statusMap[selectedOrder.status]?.text}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="金额">¥{selectedOrder.totalAmount}</Descriptions.Item>
              <Descriptions.Item label="入住日期">{selectedOrder.bizDetail?.checkIn || '-'}</Descriptions.Item>
              <Descriptions.Item label="离店日期">{selectedOrder.bizDetail?.checkOut || '-'}</Descriptions.Item>
              <Descriptions.Item label="住客姓名">{selectedOrder.bizDetail?.guestInfo?.name || '-'}</Descriptions.Item>
              <Descriptions.Item label="手机号">{selectedOrder.bizDetail?.guestInfo?.phone || '-'}</Descriptions.Item>
              <Descriptions.Item label="创建时间">{selectedOrder.createdAt || '-'}</Descriptions.Item>
              <Descriptions.Item label="取消原因">{'-'}</Descriptions.Item>
            </Descriptions>
          )}
        </Modal>
      </Spin>
    </div>
  );
};

export default MyOrders;
