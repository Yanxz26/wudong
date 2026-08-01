import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Tag, Modal, Form, Input, Select, message, Popconfirm, Row, Col, Tabs, Card } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, PictureOutlined, ToolOutlined, SafetyOutlined } from '@ant-design/icons';
import { getMerchantHomestays, createHomestay, updateHomestay, toggleHomestayStatus, deleteHomestay } from '@api/merchant-lodging';
import { useAuthStore } from '@store/useAuthStore';

const { TextArea } = Input;

const HomestayManage: React.FC = () => {
  const { user } = useAuthStore();
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form] = Form.useForm();
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchList = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const result = await getMerchantHomestays({ merchantId: user.id, page, pageSize: 10 });
      setList(result.list);
      setTotal(result.total);
    } catch { message.error('获取列表失败'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchList(); }, [user, page]);

  const handleSave = async () => {
    const values = await form.validateFields();
    try {
      if (editingId) {
        await updateHomestay(editingId, { ...values, merchantId: user!.id });
        message.success('更新成功');
      } else {
        await createHomestay({ ...values, merchantId: user!.id });
        message.success('创建成功，待平台审核');
      }
      setModalVisible(false);
      fetchList();
    } catch { message.error('操作失败'); }
  };

  const handleToggleStatus = async (id: number, status: number) => {
    await toggleHomestayStatus(id, user!.id, status);
    message.success(status === 1 ? '已上架' : '已下架');
    fetchList();
  };

  const handleDelete = async (id: number) => {
    await deleteHomestay(id, user!.id);
    message.success('已删除');
    fetchList();
  };

  const openEdit = (record: any) => {
    setEditingId(record.id);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 50 },
    { title: '封面', dataIndex: 'coverImage', width: 80, render: (v: string) =>
      v ? <img src={v} alt="" style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 6 }} /> : <span style={{color:'#ccc'}}>无</span>
    },
    { title: '民宿名称', dataIndex: 'name', ellipsis: true, width: 180 },
    { title: '位置', render: (_: any, r: any) => `${r.city || ''} ${r.district || ''} ${r.village || ''}`, ellipsis: true, width: 180 },
    {
      title: '状态', dataIndex: 'status', width: 80,
      render: (s: number) => {
        const map: Record<number, { color: string; text: string }> = {
          0: { color: 'orange', text: '待审核' }, 1: { color: 'green', text: '已上架' },
          2: { color: 'red', text: '已驳回' }, 3: { color: 'default', text: '已下架' },
        };
        return <Tag color={map[s]?.color}>{map[s]?.text || s}</Tag>;
      },
    },
    { title: '最低价', dataIndex: 'minPrice', width: 90, render: (v: number) => v ? <span style={{color:'#E85D2F'}}>¥{v}</span> : '-' },
    { title: '评分', dataIndex: 'avgRating', width: 70, render: (v: number) => v > 0 ? `${v}分` : '-' },
    { title: '评价', dataIndex: 'reviewCount', width: 60 },
    {
      title: '操作', width: 240,
      render: (_: any, record: any) => (
        <Space size={2} wrap>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(record)}>编辑</Button>
          {record.status === 1
            ? <Button size="small" onClick={() => handleToggleStatus(record.id, 3)}>下架</Button>
            : record.status === 3
              ? <Button size="small" onClick={() => handleToggleStatus(record.id, 1)}>上架</Button>
              : null}
          <Popconfirm title="确认删除?" onConfirm={() => handleDelete(record.id)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h3 style={{ margin: 0 }}>民宿管理</h3>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => {
          setEditingId(null); form.resetFields(); setModalVisible(true);
        }}>新增民宿</Button>
      </div>

      <Table columns={columns} dataSource={list} rowKey="id" loading={loading}
        pagination={{ current: page, total, pageSize: 10, onChange: setPage }}
        locale={{ emptyText: '暂无民宿，点击右上角新增' }} />

      <Modal title={editingId ? '编辑民宿' : '新增民宿'} open={modalVisible}
        onOk={handleSave} onCancel={() => setModalVisible(false)} width={720} destroyOnClose>
        <Tabs items={[
          { key: 'basic', label: '基本信息', children: (
            <Form form={form} layout="vertical">
              <Form.Item name="name" label="民宿名称" rules={[{ required: true, message: '请输入名称' }]}>
                <Input placeholder="请输入民宿名称" />
              </Form.Item>
              <Row gutter={16}>
                <Col span={8}><Form.Item name="province" label="省" initialValue="贵州省"><Input /></Form.Item></Col>
                <Col span={8}><Form.Item name="city" label="市/州" rules={[{ required: true }]}><Input placeholder="如: 黔东南苗族侗族自治州" /></Form.Item></Col>
                <Col span={8}><Form.Item name="district" label="区/县" rules={[{ required: true }]}><Input placeholder="如: 雷山县" /></Form.Item></Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}><Form.Item name="village" label="苗寨/村名"><Input placeholder="如: 西江千户苗寨" /></Form.Item></Col>
                <Col span={12}><Form.Item name="address" label="详细地址"><Input /></Form.Item></Col>
              </Row>
            </Form>
          )},
          { key: 'media', label: <><PictureOutlined /> 图片</>, children: (
            <div>
              <Form form={form} layout="vertical">
                <Form.Item name="coverImage" label="封面图URL">
                  <Input placeholder="https://images.unsplash.com/...?w=800" />
                </Form.Item>
              </Form>
              {form.getFieldValue('coverImage') && (
                <img src={form.getFieldValue('coverImage')} alt="" style={{width:200,height:150,objectFit:'cover',borderRadius:8}} />
              )}
              <p style={{ color: '#8c8c8c', fontSize: 12, marginTop: 8 }}>提示：图片和设施可在编辑后通过详情接口展示</p>
            </div>
          )},
          { key: 'detail', label: <><ToolOutlined /> 详情</>, children: (
            <Form form={form} layout="vertical">
              <Form.Item name="description" label="民宿描述">
                <TextArea rows={5} placeholder="描述民宿特色、周边环境、文化体验..." />
              </Form.Item>
              <Row gutter={16}>
                <Col span={12}><Form.Item name="longitude" label="经度"><Input placeholder="108.1234" /></Form.Item></Col>
                <Col span={12}><Form.Item name="latitude" label="纬度"><Input placeholder="26.4567" /></Form.Item></Col>
              </Row>
            </Form>
          )},
        ]} />
      </Modal>
    </div>
  );
};

export default HomestayManage;
