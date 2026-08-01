import React, { useEffect, useState } from 'react';
import { Table, Tag, Select, Row, Col, Card, Statistic, Modal, Descriptions, message, Space } from 'antd';
import { ShoppingCartOutlined, DollarOutlined } from '@ant-design/icons';
import { getMerchantOrders } from '@api/merchant-lodging';
import { useAuthStore } from '@store/useAuthStore';

const OrderManage: React.FC = () => {
  const { user } = useAuthStore();
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string | undefined>();
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  // 统计数据
  const stats = {
    total: total,
    pending: list.filter(o => o.status === 'pending').length,
    paid: list.filter(o => o.status === 'paid').length,
    revenue: list.filter(o => o.status !== 'cancelled').reduce((s, o) => s + (o.totalAmount || 0), 0),
  };

  const fetchList = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const result = await getMerchantOrders({
        merchantId: user.id,
        status: statusFilter,
        page,
        pageSize: 10,
      });
      setList(result.list || []);
      setTotal(result.total || 0);
    } catch { message.error('获取订单列表失败'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchList(); }, [user, page, statusFilter]);

  const statusMap: Record<string, { color: string; text: string }> = {
    pending: { color: 'orange', text: '待支付' },
    paid: { color: 'blue', text: '已支付' },
    checkin: { color: 'green', text: '已入住' },
    completed: { color: 'default', text: '已完成' },
    cancelled: { color: 'red', text: '已取消' },
    refund: { color: 'red', text: '退款中' },
  };

  const columns = [
    { title: '订单号', dataIndex: 'orderSn', width: 180, ellipsis: true },
    {
      title: '民宿', dataIndex: 'bizName', width: 140, ellipsis: true,
      render: (_: any, r: any) => r.bizDetail?.homestayId ? `民宿#${r.bizDetail.homestayId}` : '-',
    },
    {
      title: '入住/离店', width: 180,
      render: (_: any, r: any) => {
        const d = r.bizDetail;
        return d ? `${d.checkIn || '-'} ~ ${d.checkOut || '-'}` : '-';
      },
    },
    {
      title: '住客', width: 100,
      render: (_: any, r: any) => r.bizDetail?.guestInfo?.name || '-',
    },
    {
      title: '金额', dataIndex: 'totalAmount', width: 100,
      render: (v: number) => <span style={{ color: '#E85D2F', fontWeight: 600 }}>¥{v || 0}</span>,
    },
    {
      title: '状态', dataIndex: 'status', width: 80,
      render: (s: string) => <Tag color={statusMap[s]?.color}>{statusMap[s]?.text || s}</Tag>,
    },
    {
      title: '时间', dataIndex: 'createdAt', width: 120,
      render: (v: string) => v ? v.slice(0, 10) : '-',
    },
    {
      title: '操作', width: 80,
      render: (_: any, record: any) => (
        <a onClick={() => { setSelectedOrder(record); setDetailVisible(true); }}>详情</a>
      ),
    },
  ];

  return (
    <div>
      <h3>住宿订单管理</h3>

      <Row gutter={16} style={{ marginBottom: 20 }}>
        <Col span={6}>
          <Card size="small"><Statistic title="订单总数" value={stats.total} prefix={<ShoppingCartOutlined />} /></Card>
        </Col>
        <Col span={6}>
          <Card size="small"><Statistic title="待支付" value={stats.pending} valueStyle={{ color: '#faad14' }} /></Card>
        </Col>
        <Col span={6}>
          <Card size="small"><Statistic title="已支付" value={stats.paid} valueStyle={{ color: '#1890ff' }} /></Card>
        </Col>
        <Col span={6}>
          <Card size="small"><Statistic title="交易额" value={stats.revenue} prefix="¥" valueStyle={{ color: '#52c41a' }} /></Card>
        </Col>
      </Row>

      <Space style={{ marginBottom: 16 }}>
        <Select placeholder="筛选状态" value={statusFilter} onChange={setStatusFilter}
          allowClear style={{ width: 150 }}
          options={Object.entries(statusMap).map(([k, v]) => ({ label: v.text, value: k }))} />
      </Space>

      <Table columns={columns} dataSource={list} rowKey="orderId" loading={loading}
        pagination={{ current: page, total, pageSize: 10, onChange: setPage }}
        locale={{ emptyText: '暂无订单' }} />

      <Modal title="订单详情" open={detailVisible} onCancel={() => setDetailVisible(false)} footer={null} width={560}>
        {selectedOrder && (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="订单号">{selectedOrder.orderSn}</Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={statusMap[selectedOrder.status]?.color}>{statusMap[selectedOrder.status]?.text}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="金额">¥{selectedOrder.totalAmount}</Descriptions.Item>
            <Descriptions.Item label="用户ID">{selectedOrder.userId}</Descriptions.Item>
            <Descriptions.Item label="入住日期">{selectedOrder.bizDetail?.checkIn || '-'}</Descriptions.Item>
            <Descriptions.Item label="离店日期">{selectedOrder.bizDetail?.checkOut || '-'}</Descriptions.Item>
            <Descriptions.Item label="住客姓名">{selectedOrder.bizDetail?.guestInfo?.name || '-'}</Descriptions.Item>
            <Descriptions.Item label="手机号">{selectedOrder.bizDetail?.guestInfo?.phone || '-'}</Descriptions.Item>
            <Descriptions.Item label="创建时间">{selectedOrder.createdAt || '-'}</Descriptions.Item>
            <Descriptions.Item label="取消原因">{selectedOrder.cancelReason || '-'}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default OrderManage;
