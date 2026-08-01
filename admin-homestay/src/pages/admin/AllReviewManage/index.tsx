import React, { useEffect, useState } from 'react';
import { Table, Button, Tag, Rate, Popconfirm, message, Select, Input, Row, Col, Card, Statistic, Modal, Image, Space } from 'antd';
import { EyeInvisibleOutlined, EyeOutlined, SearchOutlined, ReloadOutlined, StarFilled } from '@ant-design/icons';
import { getAdminReviews, hideReview, getReviewHomestayOptions } from '@api/admin-lodging';

const AllReviewManage: React.FC = () => {
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<number | undefined>();
  const [homestayFilter, setHomestayFilter] = useState<number | undefined>();
  const [keyword, setKeyword] = useState('');
  const [homestays, setHomestays] = useState<any[]>([]);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedReview, setSelectedReview] = useState<any>(null);

  useEffect(() => {
    getReviewHomestayOptions()
      .then(r => setHomestays(Array.isArray(r) ? r : [])).catch(() => {});
  }, []);

  const fetchList = async () => {
    setLoading(true);
    try {
      const result = await getAdminReviews({
        status: statusFilter,
        homestayId: homestayFilter,
        page,
        pageSize: 10,
      });
      let filtered = result.list || [];
      if (keyword) {
        const kw = keyword.toLowerCase();
        filtered = filtered.filter((r: any) =>
          (r.content || '').toLowerCase().includes(kw) ||
          String(r.userId).includes(kw) ||
          String(r.homestayId).includes(kw)
        );
      }
      setList(filtered);
      setTotal(keyword ? filtered.length : result.total || 0);
    } catch { message.error('获取评价列表失败'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchList(); }, [page, statusFilter, homestayFilter]);

  const handleSearch = () => { setPage(1); fetchList(); };

  const handleToggle = async (id: number, status: number) => {
    await hideReview(id, status);
    message.success(status === 0 ? '已隐藏' : '已显示');
    fetchList();
  };

  // 统计数据
  const stats = {
    total: total,
    normal: list.filter(r => r.status === 1).length,
    hidden: list.filter(r => r.status === 0).length,
    avgRating: list.length > 0 ? Math.round(list.reduce((s, r) => s + (r.rating || 0), 0) / list.length * 10) / 10 : 0,
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 55 },
    { title: '用户ID', dataIndex: 'userId', width: 70 },
    { title: '民宿ID', dataIndex: 'homestayId', width: 70 },
    {
      title: '评分', dataIndex: 'rating', width: 120,
      render: (v: number) => <Rate disabled value={v} count={5} style={{ fontSize: 14 }} />,
    },
    {
      title: '内容', dataIndex: 'content', ellipsis: true, width: 220,
      render: (v: string, r: any) => (
        <a onClick={() => { setSelectedReview(r); setDetailVisible(true); }}>{v || '(无文字)'}</a>
      ),
    },
    {
      title: '图片', dataIndex: 'images', width: 60,
      render: (v: string[]) => v?.length > 0 ? <Tag color="blue">{v.length}张</Tag> : '-',
    },
    {
      title: '商家回复', dataIndex: 'merchantReply', width: 100,
      render: (v: string) => v ? <Tag color="green">已回复</Tag> : <Tag color="default">未回复</Tag>,
    },
    {
      title: '状态', dataIndex: 'status', width: 70,
      render: (s: number) => s === 1 ? <Tag color="green">正常</Tag> : <Tag color="default">已隐藏</Tag>,
    },
    { title: '时间', dataIndex: 'createdAt', width: 100, render: (v: string) => v?.slice(0, 10) },
    {
      title: '操作', width: 80,
      render: (_: any, record: any) => (
        <Popconfirm
          title={`确认${record.status === 1 ? '隐藏' : '显示'}该评价？`}
          onConfirm={() => handleToggle(record.id, record.status === 1 ? 0 : 1)}
        >
          <Button size="small" icon={record.status === 1 ? <EyeInvisibleOutlined /> : <EyeOutlined />}
            danger={record.status === 1}>
            {record.status === 1 ? '隐藏' : '显示'}
          </Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <div>
      <h3>全平台评价管理</h3>

      {/* 统计 */}
      <Row gutter={16} style={{ marginBottom: 20, marginTop: 16 }}>
        <Col span={6}><Card size="small"><Statistic title="评价总数" value={stats.total} prefix={<StarFilled />} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="正常显示" value={stats.normal} valueStyle={{ color: '#52c41a' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="已隐藏" value={stats.hidden} valueStyle={{ color: '#8c8c8c' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="平均评分" value={stats.avgRating} precision={1} valueStyle={{ color: '#faad14' }} /></Card></Col>
      </Row>

      {/* 筛选 */}
      <Space wrap style={{ marginBottom: 16 }}>
        <Select placeholder="筛选状态" value={statusFilter} onChange={v => { setStatusFilter(v); setPage(1); }}
          allowClear style={{ width: 120 }}
          options={[{ label: '正常', value: 1 }, { label: '已隐藏', value: 0 }]} />
        <Select placeholder="筛选民宿" value={homestayFilter} onChange={v => { setHomestayFilter(v); setPage(1); }}
          allowClear showSearch style={{ width: 220 }}
          filterOption={(input, option) => (option?.label as string || '').includes(input)}
          options={homestays.map((h: any) => ({ label: `#${h.id} ${h.name}`, value: h.id }))} />
        <Input placeholder="搜索内容/用户ID" value={keyword} onChange={e => setKeyword(e.target.value)}
          onPressEnter={handleSearch} style={{ width: 180 }} prefix={<SearchOutlined />} allowClear />
        <Button onClick={handleSearch} type="primary" icon={<SearchOutlined />}>搜索</Button>
        <Button onClick={fetchList} icon={<ReloadOutlined />}>刷新</Button>
      </Space>

      <Table columns={columns} dataSource={list} rowKey="id" loading={loading}
        pagination={{ current: page, total, pageSize: 10, onChange: setPage, showTotal: t => `共 ${t} 条评价` }}
        locale={{ emptyText: '暂无评价数据' }} />

      {/* 详情弹窗 */}
      <Modal title="评价详情" open={detailVisible} onCancel={() => setDetailVisible(false)} footer={null} width={600}>
        {selectedReview && (
          <div>
            <Space style={{ marginBottom: 16 }}>
              <Tag>用户ID: {selectedReview.userId}</Tag>
              <Tag>民宿ID: {selectedReview.homestayId}</Tag>
              <Rate disabled value={selectedReview.rating} count={5} style={{ fontSize: 16 }} />
            </Space>
            <div style={{ padding: 12, background: '#fafafa', borderRadius: 8, marginBottom: 16, whiteSpace: 'pre-wrap' }}>
              {selectedReview.content || '(无文字内容)'}
            </div>
            {selectedReview.images?.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontWeight: 600, marginBottom: 8 }}>评价图片：</div>
                <Image.PreviewGroup>
                  <Space wrap>{selectedReview.images.map((url: string, i: number) =>
                    <Image key={i} src={url} width={100} height={100} style={{ objectFit: 'cover', borderRadius: 6 }} />
                  )}</Space>
                </Image.PreviewGroup>
              </div>
            )}
            <div style={{ padding: 12, background: '#f0f5ff', borderRadius: 8, border: '1px solid #d6e4ff' }}>
              <div style={{ fontWeight: 600, marginBottom: 4, color: '#1F5FA8' }}>
                {selectedReview.merchantReply ? '商家回复：' : '商家尚未回复'}
              </div>
              <div>{selectedReview.merchantReply || '-'}</div>
              {selectedReview.merchantReplyTime && (
                <div style={{ fontSize: 12, color: '#8c8c8c', marginTop: 4 }}>
                  回复时间：{selectedReview.merchantReplyTime}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AllReviewManage;
