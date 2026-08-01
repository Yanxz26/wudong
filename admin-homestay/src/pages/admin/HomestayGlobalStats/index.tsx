import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic, Table, Spin, Progress, Tag } from 'antd';
import {
  HomeOutlined, AuditOutlined, StarOutlined, TeamOutlined,
  CheckCircleOutlined, CloseCircleOutlined, StopOutlined, RiseOutlined,
} from '@ant-design/icons';
import { getAdminStats } from '@api/admin-lodging';

/** 简易柱状图组件 */
const BarChart: React.FC<{ data: { label: string; value: number; color?: string }[]; max?: number }> = ({ data, max }) => {
  const maxVal = max || Math.max(...data.map(d => d.value), 1);
  return (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
    {data.map((item, i) => (
      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ width: 80, fontSize: 12, textAlign: 'right', flexShrink: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.label}</span>
        <div style={{ flex: 1, background: '#f0f0f0', borderRadius: 4, height: 22, position: 'relative', overflow: 'hidden' }}>
          <div style={{
            width: `${maxVal > 0 ? (item.value / maxVal * 100) : 0}%`,
            height: '100%', borderRadius: 4,
            background: item.color || '#1F5FA8',
            transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)',
            display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 6,
          }}>
            {item.value > 0 && <span style={{ fontSize: 11, color: '#fff', fontWeight: 600 }}>{item.value}</span>}
          </div>
        </div>
      </div>
    ))}
  </div>
  );
};

const HomestayGlobalStats: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>({});

  useEffect(() => {
    setLoading(true);
    getAdminStats()
      .then(setStats)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const total = stats.totalHomestays || 0;
  const maxCity = Math.max(...(stats.cityDistribution || []).map((d: any) => d.count), 1);
  const maxRating = Math.max(...(stats.ratingDistribution || []).map((d: any) => d.count), 1);
  const maxPrice = Math.max(...(stats.priceDistribution || []).map((d: any) => d.count), 1);

  const statusColors: Record<string, string> = {
    '4.5-5.0': '#52c41a', '4.0-4.5': '#1890ff', '3.5-4.0': '#faad14', '3.0-3.5': '#fa8c16', '<3.0': '#ff4d4f',
  };

  const priceColors: Record<string, string> = {
    '0-200': '#52c41a', '200-400': '#1890ff', '400-600': '#722ed1', '600+': '#E85D2F',
  };

  const statusColumns = [
    { title: '状态', dataIndex: 'label', width: 80,
      render: (v: string) => {
        const m: Record<string, any> = { '待审核': { color: 'orange', icon: <AuditOutlined /> }, '已上架': { color: 'green', icon: <CheckCircleOutlined /> }, '已驳回': { color: 'red', icon: <CloseCircleOutlined /> }, '已下架': { color: 'default', icon: <StopOutlined /> } };
        return <Tag color={m[v]?.color} icon={m[v]?.icon}>{v}</Tag>;
      },
    },
    { title: '数量', dataIndex: 'value', width: 60, render: (v: number) => <strong>{v}</strong> },
    { title: '占比', dataIndex: 'value', width: 140,
      render: (v: number) => <Progress percent={total > 0 ? Math.round(v / total * 100) : 0} size="small" />,
    },
  ];

  const statusData = [
    { label: '已上架', value: stats.approved || 0 },
    { label: '待审核', value: stats.pending || 0 },
    { label: '已驳回', value: stats.rejected || 0 },
    { label: '已下架', value: stats.offline || 0 },
  ];

  return (
    <div>
      <h3>民宿行业大盘统计</h3>
      <Spin spinning={loading}>
        {/* ===== 第一行：核心指标卡片 ===== */}
        <Row gutter={16} style={{ marginTop: 20, marginBottom: 20 }}>
          <Col span={4}>
            <Card size="small" style={{ borderTop: '3px solid #1F5FA8' }}>
              <Statistic title="全平台民宿" value={total} prefix={<HomeOutlined />} />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small" style={{ borderTop: '3px solid #faad14' }}>
              <Statistic title="待审核" value={stats.pending || 0} prefix={<AuditOutlined />} valueStyle={{ color: stats.pending > 0 ? '#faad14' : undefined }} />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small" style={{ borderTop: '3px solid #52c41a' }}>
              <Statistic title="已通过" value={stats.approved || 0} prefix={<CheckCircleOutlined />} valueStyle={{ color: '#52c41a' }} />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small" style={{ borderTop: '3px solid #ff4d4f' }}>
              <Statistic title="已驳回" value={stats.rejected || 0} prefix={<CloseCircleOutlined />} />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small" style={{ borderTop: '3px solid #722ed1' }}>
              <Statistic title="活跃商家" value={stats.activeMerchants || 0} prefix={<TeamOutlined />} />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small" style={{ borderTop: '3px solid #E85D2F' }}>
              <Statistic title="累计评价" value={stats.totalReviews || 0} prefix={<StarOutlined />} />
            </Card>
          </Col>
        </Row>

        {/* ===== 第二行：状态分布 + 评分分布 ===== */}
        <Row gutter={16} style={{ marginBottom: 20 }}>
          <Col span={12}>
            <Card title="📊 民宿状态分布" size="small">
              <Table columns={statusColumns} dataSource={statusData} rowKey="label"
                pagination={false} size="small" showHeader={false} />
            </Card>
          </Col>
          <Col span={12}>
            <Card title="⭐ 评分分布" size="small">
              <BarChart
                data={(stats.ratingDistribution || []).map((d: any) => ({
                  label: d.range, value: d.count, max: maxRating, color: statusColors[d.range],
                }))}
                max={maxRating}
              />
              {stats.avgRating > 0 && (
                <div style={{ textAlign: 'center', marginTop: 12 }}>
                  <span style={{ fontSize: 13, color: '#8c8c8c' }}>全平台平均评分：</span>
                  <span style={{ fontSize: 24, fontWeight: 700, color: '#faad14' }}>{stats.avgRating}</span>
                  <StarOutlined style={{ color: '#faad14', marginLeft: 4 }} />
                </div>
              )}
            </Card>
          </Col>
        </Row>

        {/* ===== 第三行：城市分布 + 价格分布 ===== */}
        <Row gutter={16} style={{ marginBottom: 20 }}>
          <Col span={12}>
            <Card title="🏙️ 城市民宿数量 Top10" size="small">
              <BarChart
                data={(stats.cityDistribution || []).map((d: any) => ({
                  label: d.city, value: d.count, max: maxCity,
                  color: `hsl(${210 + Math.random() * 30}, 60%, ${45 + Math.random() * 15}%)`,
                })).map((d: any, i: number) => ({
                  ...d,
                  color: ['#1F5FA8', '#2E7BC8', '#3A8BD8', '#4A9BE8', '#5AABE8', '#6ABBf8', '#7ACBF8', '#8ADBF8', '#9AEBF8', '#AAFBF8'][i] || '#1F5FA8',
                }))}
                max={maxCity}
              />
            </Card>
          </Col>
          <Col span={12}>
            <Card title="💰 价格区间分布" size="small">
              <BarChart
                data={(stats.priceDistribution || []).map((d: any) => ({
                  label: `¥${d.range}`, value: d.count, max: maxPrice, color: priceColors[d.range],
                }))}
                max={maxPrice}
              />
              <div style={{ marginTop: 12, display: 'flex', justifyContent: 'center', gap: 16 }}>
                {Object.entries(priceColors).map(([range, color]) => (
                  <span key={range} style={{ fontSize: 11, color: '#8c8c8c', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ width: 10, height: 10, borderRadius: 2, background: color, display: 'inline-block' }} />
                    ¥{range}
                  </span>
                ))}
              </div>
            </Card>
          </Col>
        </Row>

        {/* ===== 第四行：数据摘要 ===== */}
        <Card title="📋 数据摘要" size="small">
          <Row gutter={24}>
            <Col span={8}>
              <div style={{ padding: '8px 0', borderRight: '1px solid #f0f0f0' }}>
                <div style={{ fontSize: 13, color: '#8c8c8c', marginBottom: 12 }}>上架率</div>
                <Progress type="circle" percent={total > 0 ? Math.round((stats.approved || 0) / total * 100) : 0}
                  size={100} strokeColor="#52c41a" />
              </div>
            </Col>
            <Col span={8}>
              <div style={{ padding: '8px 0', borderRight: '1px solid #f0f0f0' }}>
                <div style={{ fontSize: 13, color: '#8c8c8c', marginBottom: 12 }}>驳回率</div>
                <Progress type="circle" percent={total > 0 ? Math.round((stats.rejected || 0) / total * 100) : 0}
                  size={100} strokeColor="#ff4d4f" />
              </div>
            </Col>
            <Col span={8}>
              <div style={{ padding: '8px 0' }}>
                <div style={{ fontSize: 13, color: '#8c8c8c', marginBottom: 12 }}>有评价民宿占比</div>
                <Progress type="circle" percent={total > 0 ? Math.round((stats.ratingDistribution || []).reduce((s: number, d: any) => s + d.count, 0) / total * 100) : 0}
                  size={100} strokeColor="#faad14" />
              </div>
            </Col>
          </Row>
        </Card>
      </Spin>
    </div>
  );
};

export default HomestayGlobalStats;
