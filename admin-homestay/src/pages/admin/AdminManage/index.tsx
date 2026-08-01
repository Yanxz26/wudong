import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, Select, Space, message, Popconfirm, Tag, Switch } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, KeyOutlined } from '@ant-design/icons';
import { getAdminAccounts, createAdminAccount, updateAdminAccount, deleteAdminAccount } from '@api/admin-lodging';

const AdminManage: React.FC = () => {
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form] = Form.useForm();

  const fetchList = async () => {
    setLoading(true);
    try {
      const result = await getAdminAccounts({ page, pageSize: 10 });
      setList(result.list);
      setTotal(result.total);
    } catch { message.error('获取管理员列表失败'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchList(); }, [page]);

  const handleSave = async () => {
    const values = await form.validateFields();
    try {
      if (editingId) {
        const updateData: any = {
          role: values.role,
          realName: values.realName,
          phone: values.phone,
          status: values.status ? 1 : 0,
        };
        if (values.password) updateData.password = values.password;
        await updateAdminAccount(editingId, updateData);
        message.success('更新成功');
      } else {
        await createAdminAccount(values);
        message.success('创建成功');
      }
      setModalVisible(false);
      fetchList();
    } catch (err: any) {
      message.error(err?.message || '操作失败');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteAdminAccount(id);
      message.success('已删除');
      fetchList();
    } catch (err: any) {
      message.error(err?.message || '删除失败');
    }
  };

  const openEdit = (record: any) => {
    setEditingId(record.id);
    form.setFieldsValue({ ...record, password: '' });
    setModalVisible(true);
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 55 },
    { title: '用户名', dataIndex: 'username', width: 140 },
    { title: '姓名', dataIndex: 'realName', width: 100, render: (v: string) => v || '-' },
    { title: '手机号', dataIndex: 'phone', width: 130, render: (v: string) => v || '-' },
    {
      title: '角色', dataIndex: 'role', width: 100,
      render: (v: string) => <Tag color={v === 'admin' ? 'blue' : 'green'}>{v === 'admin' ? '超级管理员' : '审核员'}</Tag>,
    },
    {
      title: '状态', dataIndex: 'status', width: 80,
      render: (v: number) => <Tag color={v === 1 ? 'green' : 'red'}>{v === 1 ? '启用' : '禁用'}</Tag>,
    },
    { title: '创建时间', dataIndex: 'createdAt', width: 110, render: (v: string) => v?.slice(0, 10) },
    {
      title: '操作', width: 160,
      render: (_: any, record: any) => (
        <Space size={2}>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(record)}>编辑</Button>
          <Popconfirm title="确认删除该管理员？" onConfirm={() => handleDelete(record.id)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h3 style={{ margin: 0 }}>管理员账号管理</h3>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => {
          setEditingId(null); form.resetFields(); setModalVisible(true);
        }}>新增管理员</Button>
      </div>

      <Table columns={columns} dataSource={list} rowKey="id" loading={loading}
        pagination={{ current: page, total, pageSize: 10, onChange: setPage }}
        locale={{ emptyText: '暂无管理员账号' }} />

      <Modal title={editingId ? '编辑管理员' : '新增管理员'} open={modalVisible}
        onOk={handleSave} onCancel={() => setModalVisible(false)} width={520} destroyOnClose>
        <Form form={form} layout="vertical" initialValues={{ role: 'auditor', status: true }}>
          <Form.Item name="username" label="用户名" rules={[{ required: true, message: '请输入用户名' }]}>
            <Input placeholder="登录用户名" disabled={!!editingId} />
          </Form.Item>
          <Form.Item name="password" label={editingId ? '新密码（留空不修改）' : '密码'}
            rules={editingId ? [] : [{ required: true, message: '请输入密码' }]}>
            <Input.Password prefix={<KeyOutlined />} placeholder={editingId ? '留空则不修改密码' : '请输入密码'} />
          </Form.Item>
          <Space size={16} style={{ width: '100%' }}>
            <Form.Item name="realName" label="姓名" style={{ width: 180 }}>
              <Input placeholder="真实姓名" />
            </Form.Item>
            <Form.Item name="phone" label="手机号" style={{ width: 180 }}>
              <Input placeholder="手机号" />
            </Form.Item>
          </Space>
          <Space size={16} style={{ width: '100%' }}>
            <Form.Item name="role" label="角色" style={{ width: 180 }}>
              <Select options={[
                { label: '超级管理员', value: 'admin' },
                { label: '审核员', value: 'auditor' },
              ]} />
            </Form.Item>
            <Form.Item name="status" label="状态" valuePropName="checked" style={{ width: 180 }}>
              <Switch checkedChildren="启用" unCheckedChildren="禁用" />
            </Form.Item>
          </Space>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminManage;
