import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import {
  Form, Input, DatePicker, InputNumber, Button, Card, Descriptions, Row, Col,
  Steps, Result, Space, Spin, message, Alert, Divider
} from 'antd';
import { getHomestayDetail, previewBooking, submitBooking, type HomestayDetail } from '@api/lodging';
import { useAuthStore } from '@store/useAuthStore';
import dayjs from 'dayjs';
import './index.less';

const HomestayBookPage: React.FC = () => {
  const { homestayId } = useParams<{ homestayId: string }>();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [form] = Form.useForm();

  const [detail, setDetail] = useState<HomestayDetail | null>(null);
  const [step, setStep] = useState(0);
  const [preview, setPreview] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [orderResult, setOrderResult] = useState<any>(null);
  const roomTypeId = Number(params.get('roomType'));

  useEffect(() => {
    if (!homestayId) return;
    getHomestayDetail(Number(homestayId)).then(setDetail).catch(console.error);
  }, [homestayId]);

  const handlePreview = async (values: any) => {
    setLoading(true);
    try {
      const result = await previewBooking({
        roomTypeId: values.roomTypeId || roomTypeId,
        checkIn: values.dates[0].format('YYYY-MM-DD'),
        checkOut: values.dates[1].format('YYYY-MM-DD'),
        guestCount: values.guestCount || 2,
      });
      setPreview(result);
      if (result.available) setStep(1);
      else message.warning('所选日期库存不足');
    } catch { message.error('价格计算失败'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (values: any) => {
    if (!user) { message.warning('请先登录'); return; }
    setLoading(true);
    try {
      const result = await submitBooking({
        userId: user.id,
        roomTypeId: roomTypeId,
        homestayId: Number(homestayId),
        checkIn: form.getFieldValue(['dates'])?.[0]?.format('YYYY-MM-DD'),
        checkOut: form.getFieldValue(['dates'])?.[1]?.format('YYYY-MM-DD'),
        guestCount: form.getFieldValue('guestCount') || 2,
        guestInfo: {
          name: values.name,
          phone: values.phone,
          idCard: values.idCard,
        },
      });
      setOrderResult(result);
      setStep(2);
      // 保存订单到 localStorage 供订单页读取
      try {
        const stored = JSON.parse(localStorage.getItem('wudong_local_orders') || '[]');
        stored.unshift({ ...result, userId: user.id, createdAt: new Date().toISOString() });
        localStorage.setItem('wudong_local_orders', JSON.stringify(stored));
      } catch {}
    } catch { message.error('预订失败'); }
    finally { setLoading(false); }
  };

  if (orderResult) {
    return (
      <div style={{ maxWidth: 600, margin: '80px auto' }}>
        <Result
          status="success"
          title="预订成功！"
          subTitle={`订单号: ${orderResult.orderSn} | 总价: ¥${orderResult.totalPrice}`}
          extra={[
            <Button key="orders" onClick={() => navigate('/user/orders')}>查看订单</Button>,
            <Button key="home" type="primary" onClick={() => navigate('/')}>继续浏览</Button>,
          ]}
        />
      </div>
    );
  }

  return (
    <div className="booking-page">
      <Spin spinning={loading}>
        <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 24px' }}>
          <Steps current={step} style={{ marginBottom: 32 }}>
            <Steps.Step title="选择日期" />
            <Steps.Step title="填写信息" />
            <Steps.Step title="确认预订" />
          </Steps>

          {step === 0 && (
            <Card title="预订信息">
              <Form form={form} layout="vertical" onFinish={handlePreview}>
                {!roomTypeId && (
                  <Form.Item label="选择房型" name="roomTypeId" rules={[{ required: true }]}>
                    <InputNumber min={1} style={{ width: '100%' }} placeholder="请选择房型" />
                  </Form.Item>
                )}
                <Form.Item label="入住/离店日期" name="dates" rules={[{ required: true, message: '请选择日期' }]}>
                  <DatePicker.RangePicker style={{ width: '100%' }}
                    disabledDate={d => d && d < dayjs().startOf('day')}
                  />
                </Form.Item>
                <Form.Item label="入住人数" name="guestCount" initialValue={2}>
                  <InputNumber min={1} max={20} style={{ width: 200 }} />
                </Form.Item>
                <Button type="primary" htmlType="submit" size="large">查看价格</Button>
              </Form>
              {preview && (
                <Alert type={preview.available ? 'success' : 'error'} style={{ marginTop: 16 }}
                  message={preview.available
                    ? `入住${preview.nights}晚，总价 ¥${preview.totalPrice}`
                    : '部分日期库存不足'
                  }
                />
              )}
            </Card>
          )}

          {step === 1 && preview && (
            <Card title="填写入住信息">
              <Descriptions bordered size="small" style={{ marginBottom: 24 }}>
                <Descriptions.Item label="入住">{preview.checkIn}</Descriptions.Item>
                <Descriptions.Item label="离店">{preview.checkOut}</Descriptions.Item>
                <Descriptions.Item label="共">{preview.nights}晚</Descriptions.Item>
                <Descriptions.Item label="总价"><span style={{ color: '#E85D2F', fontSize: 18, fontWeight: 600 }}>¥{preview.totalPrice}</span></Descriptions.Item>
              </Descriptions>
              <Divider />
              <Form form={form} layout="vertical" onFinish={handleSubmit}
                initialValues={{ guestCount: 2 }}>
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item label="入住人姓名" name="name" rules={[{ required: true }]}>
                      <Input placeholder="请输入姓名" />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item label="手机号" name="phone" rules={[{ required: true }]}>
                      <Input placeholder="请输入手机号" />
                    </Form.Item>
                  </Col>
                </Row>
                <Form.Item label="身份证号" name="idCard">
                  <Input placeholder="选填" />
                </Form.Item>
                <Space>
                  <Button onClick={() => setStep(0)}>返回修改</Button>
                  <Button type="primary" htmlType="submit" size="large">提交预订</Button>
                </Space>
              </Form>
            </Card>
          )}
        </div>
      </Spin>
    </div>
  );
};

export default HomestayBookPage;
