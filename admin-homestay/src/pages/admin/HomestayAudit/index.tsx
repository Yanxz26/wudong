import React, { useEffect, useState } from 'react';
import { Table, Tag, Button, Modal, Input, Space, message, Select, Descriptions, Image, Row, Col, Card, Statistic } from 'antd';
import { CheckOutlined, CloseOutlined, EyeOutlined, StopOutlined, ReloadOutlined } from '@ant-design/icons';
import { getAdminHomestays, auditHomestay, forceOfflineHomestay, getAdminStats } from '@api/admin-lodging';

const HomestayAudit: React.FC = () => {
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<number | undefined>(0);
  const [auditModal, setAuditModal] = useState<{ id: number; type: 'approve' | 'reject' } | null>(null);
  const [remark, setRemark] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [stats, setStats] = useState<any>({});

  const fetchList = async () => {
    setLoading(true);
    try {
      const result = await getAdminHomestays({ status: statusFilter, page, pageSize: 10 });
      setList(result.list);
      setTotal(result.total);
    } catch { message.error('获取列表失败'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchList(); }, [statusFilter, page]);
  useEffect(() => { getAdminStats().then(setStats).catch(() => {}); }, []);

  const handleAudit = async () => {
    if (!auditModal) return;
    const status = auditModal.type === 'approve' ? 1 : 2;
    if (auditModal.type === 'reject' && !remark.trim()) {
      message.warning('驳回时请填写原因'); return;
    }
    try {
      await auditHomestay(auditModal.id, status, remark);
      message.success(auditModal.type === 'approve' ? '审核通过' : '已驳回');
      setAuditModal(null); setRemark('');
      fetchList();
    } catch { message.error('操作失败'); }
  };

  const handleForceOffline = async (id: number) => {
    await forceOfflineHomestay(id);
    message.success('已强制下架');
    fetchList();
  };

  const statusMap: Record<number, { color: string; text: string }> = {
    0: { color: 'orange', text: '待审核' },
    1: { color: 'green', text: '已通过' },
    2: { color: 'red', text: '已驳回' },
    3: { color: 'default', text: '已下架' },
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 55 },
    {
      title: '封面', dataIndex: 'coverImage', width: 70,
      render: (v: string) => v ? <Image src={v} width={44} height={44} style={{ objectFit: 'cover', borderRadius: 6 }} preview={{ mask: '查看' }} /> : '-',
    },
    { title: '民宿名称', dataIndex: 'name', ellipsis: true, width: 170 },
    { title: '商家ID', dataIndex: 'merchantId', width: 70 },
    { title: '城市', dataIndex: 'city', width: 100, ellipsis: true },
    { title: '区域', dataIndex: 'district', width: 100, ellipsis: true },
    {
      title: '状态', dataIndex: 'status', width: 80,
      render: (s: number) => <Tag color={statusMap[s]?.color}>{statusMap[s]?.text || s}</Tag>,
    },
    { title: '提交时间', dataIndex: 'createdAt', width: 110, render: (v: string) => v?.slice(0, 10) },
    {
      title: '操作', width: 240,
      render: (_: any, record: any) => (
        <Space size={2} wrap>
          <Button size="small" icon={<EyeOutlined />}
            onClick={() => { setSelectedRecord(record); setDetailVisible(true); }}>详情</Button>
          {record.status === 0 && (
            <>
              <Button size="small" type="primary" icon={<CheckOutlined />}
                onClick={() => setAuditModal({ id: record.id, type: 'approve' })}>通过</Button>
              <Button size="small" danger icon={<CloseOutlined />}
                onClick={() => setAuditModal({ id: record.id, type: 'reject' })}>驳回</Button>
            </>
          )}
          {record.status === 1 && (
            <Button size="small" danger icon={<StopOutlined />}
              onClick={() => handleForceOffline(record.id)}>下架</Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      {/* 统计看板 */}
      <Row gutter={16} style={{ marginBottom: 20 }}>
        <Col span={6}><Card size="small"><Statistic title="全平台民宿" value={stats.totalHomestays || 0} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="待审核" value={stats.pending || 0} valueStyle={{ color: '#faad14' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="已通过" value={stats.approved || 0} valueStyle={{ color: '#52c41a' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="累计评价" value={stats.totalReviews || 0} /></Card></Col>
      </Row>

      {/* 筛选+刷新 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h3 style={{ margin: 0 }}>民宿资质审核</h3>
        <Space>
          <Select value={statusFilter} onChange={v => { setStatusFilter(v); setPage(1); }} style={{ width: 130 }}
            options={[{ label: '待审核', value: 0 }, { label: '已通过', value: 1 }, { label: '已驳回', value: 2 }, { label: '已下架', value: 3 }]}
            placeholder="全部状态" allowClear />
          <Button icon={<ReloadOutlined />} onClick={fetchList}>刷新</Button>
        </Space>
      </div>

      <Table columns={columns} dataSource={list} rowKey="id" loading={loading}
        pagination={{ current: page, total, pageSize: 10, onChange: setPage, showTotal: t => `共 ${t} 条` }} />

      {/* 审核弹窗 */}
      <Modal title={auditModal?.type === 'approve' ? '审核通过' : '驳回申请'}
        open={!!auditModal} onOk={handleAudit} onCancel={() => { setAuditModal(null); setRemark(''); }}>
        <p style={{ marginBottom: 12, color: '#8c8c8c' }}>
          {auditModal?.type === 'approve' ? '确认通过该民宿审核？通过后将立即上架展示。' : '请填写驳回原因，商家可查看并修改后重新提交。'}
        </p>
        <Input.TextArea value={remark} onChange={e => setRemark(e.target.value)}
          rows={3} placeholder={auditModal?.type === 'approve' ? '审核备注（选填）' : '驳回原因（必填）'} />
      </Modal>

      {/* 详情弹窗 */}
      <Modal title="民宿详情" open={detailVisible} onCancel={() => setDetailVisible(false)} footer={null} width={700}>
        {selectedRecord && (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="民宿名称" span={2}><strong>{selectedRecord.name}</strong></Descriptions.Item>
            <Descriptions.Item label="商家ID">{selectedRecord.merchantId}</Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={statusMap[selectedRecord.status]?.color}>{statusMap[selectedRecord.status]?.text}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="省">{selectedRecord.province || '-'}</Descriptions.Item>
            <Descriptions.Item label="市/州">{selectedRecord.city || '-'}</Descriptions.Item>
            <Descriptions.Item label="区/县">{selectedRecord.district || '-'}</Descriptions.Item>
            <Descriptions.Item label="村寨">{selectedRecord.village || '-'}</Descriptions.Item>
            <Descriptions.Item label="详细地址" span={2}>{selectedRecord.address || '-'}</Descriptions.Item>
            <Descriptions.Item label="最低价格">¥{selectedRecord.minPrice || '-'}</Descriptions.Item>
            <Descriptions.Item label="评分">{selectedRecord.avgRating || '-'} ({selectedRecord.reviewCount || 0}评)</Descriptions.Item>
            <Descriptions.Item label="经度">{selectedRecord.longitude || '-'}</Descriptions.Item>
            <Descriptions.Item label="纬度">{selectedRecord.latitude || '-'}</Descriptions.Item>
            <Descriptions.Item label="驳回备注" span={2}>{selectedRecord.auditRemark || '-'}</Descriptions.Item>
            <Descriptions.Item label="描述" span={2}>
              <div style={{ maxHeight: 120, overflow: 'auto' }}>{selectedRecord.description || '-'}</div>
            </Descriptions.Item>
            <Descriptions.Item label="封面图" span={2}>
              {selectedRecord.coverImage ? <Image src={selectedRecord.coverImage} width={200} /> : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="创建时间">{selectedRecord.createdAt || '-'}</Descriptions.Item>
            <Descriptions.Item label="更新时间">{selectedRecord.updatedAt || '-'}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default HomestayAudit;
