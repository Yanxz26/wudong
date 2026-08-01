import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Space, message, Popconfirm, Select, Row, Col } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { getRoomTypes, createRoomType, updateRoomType, deleteRoomType } from '@api/merchant-lodging';
import { getMerchantHomestays } from '@api/merchant-lodging';
import { useAuthStore } from '@store/useAuthStore';

const RoomTypeManage: React.FC = () => {
  const { user } = useAuthStore();
  const [list, setList] = useState<any[]>([]);
  const [homestays, setHomestays] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedHomestayId, setSelectedHomestayId] = useState<number | undefined>();
  const [form] = Form.useForm();

  useEffect(() => {
    if (user) {
      getMerchantHomestays({ merchantId: user.id, page: 1, pageSize: 100 })
        .then(r => setHomestays(r.list))
        .catch(() => {});
    }
  }, [user]);

  const fetchList = async () => {
    if (!selectedHomestayId) { setList([]); return; }
    setLoading(true);
    try {
      const result = await getRoomTypes(selectedHomestayId);
      setList(Array.isArray(result) ? result : result.list || []);
    } catch { message.error('获取房型列表失败'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchList(); }, [selectedHomestayId]);

  const handleSave = async () => {
    const values = await form.validateFields();
    try {
      if (editingId) {
        await updateRoomType(editingId, { ...values, homestayId: selectedHomestayId });
        message.success('更新成功');
      } else {
        await createRoomType({ ...values, homestayId: selectedHomestayId });
        message.success('创建成功');
      }
      setModalVisible(false);
      fetchList();
    } catch { message.error('操作失败'); }
  };

  const handleDelete = async (id: number) => {
    await deleteRoomType(id);
    message.success('已删除');
    fetchList();
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 50 },
    { title: '房型名称', dataIndex: 'name', ellipsis: true },
    { title: '床型', dataIndex: 'bedType', width: 100 },
    { title: '面积', dataIndex: 'areaSqm', width: 70, render: (v: number) => v ? `${v}㎡` : '-' },
    { title: '最多入住', dataIndex: 'maxGuests', width: 80 },
    { title: '总间数', dataIndex: 'roomCount', width: 70 },
    { title: '楼层', dataIndex: 'floor', width: 70 },
    {
      title: '平日价', dataIndex: 'basePrice', width: 100,
      render: (v: number) => <span style={{ color: '#E85D2F', fontWeight: 600 }}>¥{v}</span>,
    },
    {
      title: '周末价', dataIndex: 'weekendPrice', width: 100,
      render: (v: number) => v ? `¥${v}` : <span style={{ color: '#8c8c8c' }}>-</span>,
    },
    { title: '排序', dataIndex: 'sortOrder', width: 60 },
    {
      title: '操作', width: 140,
      render: (_: any, record: any) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => {
            setEditingId(record.id);
            form.setFieldsValue(record);
            setModalVisible(true);
          }}>编辑</Button>
          <Popconfirm title="确认删除?" onConfirm={() => handleDelete(record.id)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Space>
          <h3 style={{ margin: 0 }}>房型配置管理</h3>
          <Select
            placeholder="选择民宿"
            value={selectedHomestayId}
            onChange={v => setSelectedHomestayId(v)}
            style={{ width: 200 }}
            allowClear
            options={homestays.map((h: any) => ({ label: h.name, value: h.id }))}
          />
        </Space>
        <Button type="primary" icon={<PlusOutlined />} disabled={!selectedHomestayId}
          onClick={() => { setEditingId(null); form.resetFields(); setModalVisible(true); }}>
          新增房型
        </Button>
      </div>

      <Table columns={columns} dataSource={list} rowKey="id" loading={loading}
        locale={{ emptyText: selectedHomestayId ? '暂无房型，点击新增' : '请先选择民宿' }} />

      <Modal title={editingId ? '编辑房型' : '新增房型'} open={modalVisible}
        onOk={handleSave} onCancel={() => setModalVisible(false)} width={640}>
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="房型名称" rules={[{ required: true, message: '请输入房型名称' }]}>
            <Input placeholder="如: 吊脚楼观景大床房" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="bedType" label="床型"><Input placeholder="大床/双床/榻榻米" /></Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="areaSqm" label="面积(㎡)"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="floor" label="楼层"><Input placeholder="如: 2-3层" /></Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="maxGuests" label="最大入住" initialValue={2}>
                <InputNumber min={1} max={20} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="roomCount" label="总间数" initialValue={1}>
                <InputNumber min={1} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="sortOrder" label="排序" initialValue={0}>
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="basePrice" label="平日价(¥)" rules={[{ required: true, message: '必填' }]}>
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="weekendPrice" label="周末价(¥)">
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="description" label="房型描述">
            <Input.TextArea rows={3} placeholder="描述房型特色..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default RoomTypeManage;
