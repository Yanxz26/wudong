import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic } from 'antd';
import { HomeOutlined, StarOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import { getMerchantStats } from '@api/merchant-lodging';
import { useAuthStore } from '@store/useAuthStore';

const DataStats: React.FC = () => {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<any>({});

  useEffect(() => {
    if (user) getMerchantStats(user.id).then(setStats).catch(console.error);
  }, [user]);

  return (
    <div>
      <h3>商家经营数据看板</h3>
      <Row gutter={24} style={{ marginTop: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic title="民宿总数" value={stats.totalHomestays || 0} prefix={<HomeOutlined />} />
            <div style={{ marginTop: 12, fontSize: 12, color: '#8c8c8c' }}>
              已上架 {stats.approvedCount || 0} | 审核中 {stats.pendingCount || 0}
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="累计评价" value={stats.totalReviews || 0} prefix={<StarOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="平均评分" value={stats.avgRating || 0} prefix={<StarOutlined />} precision={1} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="本月订单" value={0} prefix={<ShoppingCartOutlined />} />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default DataStats;
