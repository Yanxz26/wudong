import React, { useEffect, useState, useMemo } from 'react';
import { Table, Button, InputNumber, DatePicker, Select, Space, message, Card, Row, Col, Tag, Tabs } from 'antd';
import { ReloadOutlined, CalendarOutlined } from '@ant-design/icons';
import { batchUpdateCalendar, generateCalendar, getRoomTypes } from '@api/merchant-lodging';
import { getMerchantHomestays } from '@api/merchant-lodging';
import { getHomestayCalendar } from '@api/merchant-lodging';
import { useAuthStore } from '@store/useAuthStore';
import dayjs from 'dayjs';

const CalendarManage: React.FC = () => {
  const { user } = useAuthStore();
  const [homestays, setHomestays] = useState<any[]>([]);
  const [roomTypes, setRoomTypes] = useState<any[]>([]);
  const [selectedHomestay, setSelectedHomestay] = useState<number | undefined>();
  const [selectedRoomType, setSelectedRoomType] = useState<number | undefined>();
  const [calendarData, setCalendarData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // 批量更新
  const [price, setPrice] = useState(200);
  const [count, setCount] = useState(5);
  const [dateRange, setDateRange] = useState<[string, string]>(['', '']);
  const [status, setStatus] = useState(1);

  useEffect(() => {
    if (user) getMerchantHomestays({ merchantId: user.id, page: 1, pageSize: 100 })
      .then(r => setHomestays(r.list)).catch(() => {});
  }, [user]);

  useEffect(() => {
    if (selectedHomestay) {
      getRoomTypes(selectedHomestay)
        .then(r => setRoomTypes(Array.isArray(r) ? r : r.list || []))
        .catch(() => setRoomTypes([]));
      setSelectedRoomType(undefined);
    } else {
      setRoomTypes([]);
    }
    setCalendarData([]);
  }, [selectedHomestay]);

  const fetchCalendar = async () => {
    if (!selectedHomestay) { message.warning('请选择民宿'); return; }
    setLoading(true);
    try {
      const today = dayjs().format('YYYY-MM-DD');
      const end = dayjs().add(30, 'day').format('YYYY-MM-DD');
      const result = await getHomestayCalendar(selectedHomestay, today, end);
      // 展平为表格数据
      if (selectedRoomType && result[selectedRoomType]) {
        setCalendarData(result[selectedRoomType]);
      } else {
        // 合并所有房型
        const flat: any[] = [];
        Object.entries(result).forEach(([rtId, dates]: [string, any]) => {
          const rt = roomTypes.find(r => r.id === Number(rtId));
          (dates as any[]).forEach((d: any) => {
            flat.push({ ...d, roomTypeId: Number(rtId), roomTypeName: rt?.name || `房型${rtId}` });
          });
        });
        setCalendarData(flat);
      }
    } catch { message.error('获取日历失败'); setCalendarData([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (selectedHomestay) fetchCalendar(); }, [selectedRoomType]);

  const handleBatchUpdate = async () => {
    if (!selectedHomestay || !selectedRoomType) { message.warning('请选择民宿和房型'); return; }
    if (!dateRange[0] || !dateRange[1]) { message.warning('请选择日期范围'); return; }
    const dates: string[] = [];
    let c = dayjs(dateRange[0]);
    const e = dayjs(dateRange[1]);
    while (c <= e) { dates.push(c.format('YYYY-MM-DD')); c = c.add(1, 'day'); }
    try {
      await batchUpdateCalendar({
        homestayId: selectedHomestay,
        roomTypeId: selectedRoomType,
        updates: dates.map(date => ({ date, price, availableCount: count, status })),
      });
      message.success(`已更新${dates.length}天房态`);
      fetchCalendar();
    } catch { message.error('更新失败'); }
  };

  const handleGenerate = async () => {
    if (!selectedHomestay || !selectedRoomType) { message.warning('请选择民宿和房型'); return; }
    try {
      await generateCalendar(selectedHomestay, selectedRoomType);
      message.success('已生成90天日历');
      fetchCalendar();
    } catch { message.error('生成失败'); }
  };

  const columns = [
    { title: '日期', dataIndex: 'date', width: 120, render: (v: string) => <strong>{v}</strong> },
    ...(selectedRoomType ? [] : [{ title: '房型', dataIndex: 'roomTypeName', width: 160 }]),
    { title: '可售间数', dataIndex: 'availableCount', width: 100,
      render: (v: number) => <span style={{ color: v === 0 ? '#ff4d4f' : '#52c41a', fontWeight: 600 }}>{v}</span> },
    { title: '价格', dataIndex: 'price', width: 100, render: (v: number) => `¥${v}` },
    { title: '状态', dataIndex: 'status', width: 80,
      render: (s: number) => {
        const m: Record<number, any> = { 0: { color: 'default', text: '关闭' }, 1: { color: 'green', text: '可售' }, 2: { color: 'red', text: '售罄' } };
        return <Tag color={m[s]?.color}>{m[s]?.text || s}</Tag>;
      },
    },
  ];

  return (
    <div>
      <h3>房态日历管理</h3>

      {/* 选择区 */}
      <Card size="small" style={{ marginBottom: 16 }}>
        <Row gutter={16} align="middle">
          <Col>
            <label>民宿:</label>
            <Select placeholder="选择民宿" value={selectedHomestay} onChange={setSelectedHomestay}
              style={{ width: 200, marginLeft: 8 }} allowClear
              options={homestays.map(h => ({ label: h.name, value: h.id }))} />
          </Col>
          <Col>
            <label>房型:</label>
            <Select placeholder="选择房型" value={selectedRoomType} onChange={setSelectedRoomType}
              style={{ width: 200, marginLeft: 8 }} allowClear
              options={roomTypes.map(r => ({ label: r.name, value: r.id }))} />
          </Col>
          <Col>
            <Button icon={<ReloadOutlined />} onClick={fetchCalendar}>刷新日历</Button>
          </Col>
        </Row>
      </Card>

      {/* 批量操作 */}
      <Card size="small" title="批量更新房态" style={{ marginBottom: 16 }}>
        <Row gutter={[12, 12]} align="middle">
          <Col>
            <label>日期范围</label>
            <DatePicker.RangePicker style={{ marginLeft: 8 }}
              disabledDate={d => d < dayjs().startOf('day')}
              onChange={dates => {
                if (dates?.[0] && dates?.[1])
                  setDateRange([dates[0].format('YYYY-MM-DD'), dates[1].format('YYYY-MM-DD')]);
              }} />
          </Col>
          <Col><label>价格</label><InputNumber value={price} onChange={v => setPrice(v || 0)} min={0} style={{ width: 100, marginLeft: 8 }} prefix="¥" /></Col>
          <Col><label>库存</label><InputNumber value={count} onChange={v => setCount(v || 0)} min={0} style={{ width: 80, marginLeft: 8 }} /></Col>
          <Col>
            <label>状态</label>
            <Select value={status} onChange={setStatus} style={{ width: 90, marginLeft: 8 }}
              options={[{ label: '可售', value: 1 }, { label: '关闭', value: 0 }, { label: '售罄', value: 2 }]} />
          </Col>
          <Col>
            <Button type="primary" onClick={handleBatchUpdate} disabled={!selectedRoomType}>批量更新</Button>
            <Button onClick={handleGenerate} disabled={!selectedRoomType} style={{ marginLeft: 8 }}
              icon={<CalendarOutlined />}>生成90天日历</Button>
          </Col>
        </Row>
      </Card>

      {/* 日历表格 */}
      <Card title={`日历视图 (${selectedRoomType ? roomTypes.find(r => r.id === selectedRoomType)?.name || '' : '全部房型'})`}>
        <Table columns={columns.filter(Boolean)} dataSource={calendarData} rowKey="date" loading={loading}
          pagination={{ pageSize: 31 }} size="small"
          locale={{ emptyText: '请选择民宿后点击"刷新日历"' }} />
      </Card>
    </div>
  );
};

export default CalendarManage;
