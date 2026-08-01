import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Input, Rate, Tag, Space, message, Select, Row, Col, Card, Statistic } from 'antd';
import { StarFilled, MessageOutlined, ReloadOutlined } from '@ant-design/icons';
import { getMerchantReviews, replyReview, getMerchantHomestays } from '@api/merchant-lodging';
import { useAuthStore } from '@store/useAuthStore';

const ReviewManage: React.FC = () => {
  const { user } = useAuthStore();
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [homestays, setHomestays] = useState<any[]>([]);
  const [selectedHomestayId, setSelectedHomestayId] = useState<number | undefined>();
  const [replyVisible, setReplyVisible] = useState(false);
  const [currentReview, setCurrentReview] = useState<any>(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    if (user) getMerchantHomestays({ merchantId: user.id, page: 1, pageSize: 100 })
      .then(r => setHomestays(r.list)).catch(() => {});
  }, [user]);

  const fetchList = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const homestayIds = selectedHomestayId ? [selectedHomestayId] : homestays.map((h: any) => h.id);
      const result = await getMerchantReviews({
        merchantId: user.id,
        homestayIds: homestayIds.join(','),
        page,
        pageSize: 10,
      });
      setList(result.list || []);
      setTotal(result.total || 0);
    } catch { message.error('获取评价列表失败'); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (homestays.length > 0 || !user) fetchList(); }, [user, page, selectedHomestayId, homestays]);

  const handleReply = async () => {
    if (!replyText.trim() || !user) return;
    try {
      await replyReview(currentReview.id, user.id, replyText);
      message.success('回复成功');
      setReplyVisible(false);
      fetchList();
    } catch { message.error('回复失败'); }
  };

  const stats = {
    total,
    unreplied: list.filter((r: any) => !r.merchantReply).length,
    replied: list.filter((r: any) => r.merchantReply).length,
    avgRating: list.length > 0
      ? Math.round(list.reduce((s: number, r: any) => s + (r.rating || 0), 0) / list.length * 10) / 10
      : 0,
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 55 },
    { title: '用户', dataIndex: 'userId', width: 65 },
    { title: '民宿', dataIndex: 'homestayId', width: 65 },
    { title: '评分', dataIndex: 'rating', width: 140,
      render: (v: number) => <Rate disabled value={v} count={5} style={{ fontSize: 14 }} /> },
    { title: '内容', dataIndex: 'content', ellipsis: true, width: 200 },
    { title: '图片', dataIndex: 'images', width: 60,
      render: (v: string[]) => v?.length > 0 ? <Tag color="blue">{v.length}张</Tag> : '-' },
    {
      title: '回复状态', dataIndex: 'merchantReply', width: 90,
      render: (v: string) => v ? <Tag color="green">已回复</Tag> : <Tag color="orange">待回复</Tag>,
    },
    { title: '时间', dataIndex: 'createdAt', width: 100, render: (v: string) => v?.slice(0, 10) },
    {
      title: '操作', width: 100,
      render: (_: any, record: any) => (
        <Button size="small" icon={<MessageOutlined />} type={record.merchantReply ? 'default' : 'primary'}
          onClick={() => { setCurrentReview(record); setReplyText(record.merchantReply || ''); setReplyVisible(true); }}>
          {record.merchantReply ? '编辑' : '回复'}
        </Button>
      ),
    },
  ];

  return (
    <div>
      <h3>用户评价管理</h3>

      <Row gutter={16} style={{ marginBottom: 20, marginTop: 16 }}>
        <Col span={6}><Card size="small"><Statistic title="评价总数" value={stats.total} prefix={<StarFilled />} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="平均评分" value={stats.avgRating} precision={1} valueStyle={{ color: '#faad14' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="待回复" value={stats.unreplied} valueStyle={{ color: stats.unreplied > 0 ? '#ff4d4f' : '#52c41a' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="已回复" value={stats.replied} valueStyle={{ color: '#52c41a' }} /></Card></Col>
      </Row>

      <Space style={{ marginBottom: 16 }}>
        <Select placeholder="筛选民宿" value={selectedHomestayId} onChange={v => { setSelectedHomestayId(v); setPage(1); }}
          allowClear style={{ width: 220 }}
          options={homestays.map((h: any) => ({ label: h.name, value: h.id }))} />
        <Button icon={<ReloadOutlined />} onClick={fetchList}>刷新</Button>
      </Space>

      <Table columns={columns} dataSource={list} rowKey="id" loading={loading}
        pagination={{ current: page, total, pageSize: 10, onChange: setPage, showTotal: t => `共 ${t} 条` }}
        locale={{ emptyText: '暂无评价' }} />

      {/* 回复弹窗 */}
      <Modal title="回复评价" open={replyVisible} onOk={handleReply} onCancel={() => setReplyVisible(false)} width={520}>
        {currentReview && (
          <div style={{ marginBottom: 16, padding: 12, background: '#fafafa', borderRadius: 8 }}>
            <Space style={{ marginBottom: 8 }}>
              <Rate disabled value={currentReview.rating} count={5} style={{ fontSize: 14 }} />
              <Tag>用户#{currentReview.userId}</Tag>
            </Space>
            <div style={{ whiteSpace: 'pre-wrap' }}>{currentReview.content}</div>
            {currentReview.images?.length > 0 && (
              <div style={{ marginTop: 8 }}>
                {currentReview.images.map((url: string, i: number) =>
                  <img key={i} src={url} alt="" style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 4, marginRight: 8 }} />
                )}
              </div>
            )}
          </div>
        )}
        <Input.TextArea value={replyText} onChange={e => setReplyText(e.target.value)}
          rows={4} placeholder="输入回复内容，真诚的回复能提升用户好感..." />
      </Modal>
    </div>
  );
};

export default ReviewManage;
