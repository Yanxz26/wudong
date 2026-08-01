import React, { useEffect, useState } from 'react';
import { Row, Col, Button, Spin, Tag, message } from 'antd';
import { HeartFilled, EnvironmentOutlined, StarFilled, HomeOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { getMyCollects, uncollectHomestay, getHomestayList, type HomestaySummary } from '@api/lodging';
import { useAuthStore } from '@store/useAuthStore';
import { useFavoriteStore } from '@store/useFavoriteStore';
import './index.less';

const MOCK_USER_ID = 1;

const MyCollections: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const favStore = useFavoriteStore();
  const [list, setList] = useState<HomestaySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<number | null>(null);

  const userId = user?.id || MOCK_USER_ID;

  useEffect(() => {
    favStore.init();
    loadCollects();
  }, []);

  const loadCollects = async () => {
    setLoading(true);
    try {
      // 先从后端加载收藏列表
      const result = await getMyCollects(userId, 1, 100);
      if (result.list.length > 0) {
        const homestays = result.list.map((item: any) => item.homestay || item);
        setList(homestays);
        return;
      }

      // 后端没有数据，降级为从 localStorage 读取收藏ID并查询民宿
      const favIds = Array.from(favStore.favorites);
      if (favIds.length > 0) {
        const allResult = await getHomestayList({ page: 1, pageSize: 100 });
        const collected = allResult.list.filter((h: HomestaySummary) => favIds.includes(h.id));
        setList(collected);
      } else {
        setList([]);
      }
    } catch {
      message.error('加载收藏列表失败');
      setList([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUncollect = async (homestayId: number) => {
    setRemovingId(homestayId);
    try {
      await uncollectHomestay(userId, homestayId);
      await favStore.toggle(homestayId); // 同步 localStorage
      setList(prev => prev.filter(h => h.id !== homestayId));
      message.success('已取消收藏');
    } catch {
      message.error('取消收藏失败');
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="collect-page">
      {/* 顶部 */}
      <div className="collect-header">
        <div className="header-inner">
          <button className="back-btn" onClick={() => navigate('/')}>
            <ArrowLeftOutlined /> 返回首页
          </button>
          <h1>
            <HeartFilled style={{ color: '#E85D2F', marginRight: 10 }} />
            我的收藏
          </h1>
          <p className="header-sub">珍藏你心仪的苗寨民宿，随时预订</p>
          <div className="header-count">
            <span className="count-num">{list.length}</span>
            <span className="count-label">家已收藏</span>
          </div>
        </div>
      </div>

      {/* 列表 */}
      <div className="collect-content">
        <Spin spinning={loading}>
          {list.length > 0 ? (
            <Row gutter={[20, 20]}>
              {list.map(item => (
                <Col key={item.id} xs={24} sm={12} lg={8} xl={6}>
                  <div className={`collect-card ${removingId === item.id ? 'removing' : ''}`}>
                    {/* 封面 */}
                    <div className="card-cover" onClick={() => navigate(`/homestay/${item.id}`)}>
                      <img
                        alt={item.name}
                        src={item.coverImage || ''}
                        onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                      <div className="cover-overlay" />
                      <div className="cover-tags">
                        <Tag color="#1F5FA8">{item.village || item.district}</Tag>
                      </div>
                      <div className="rating-badge">
                        <StarFilled style={{ color: '#fadb14', fontSize: 12 }} />
                        <span>{item.avgRating}</span>
                      </div>
                    </div>

                    {/* 信息 */}
                    <div className="card-info">
                      <div className="card-name">{item.name}</div>
                      <div className="card-location">
                        <EnvironmentOutlined />
                        <span>{item.address || `${item.city} · ${item.district}`}</span>
                      </div>
                      <div className="card-footer">
                        <div className="price-block">
                          <span className="currency">¥</span>
                          <span className="amount">{item.minPrice || '?'}</span>
                          <span className="unit">/晚起</span>
                        </div>
                        <div className="card-actions">
                          <Button
                            size="small"
                            type="primary"
                            ghost
                            onClick={() => navigate(`/book/${item.id}`)}
                          >
                            预订
                          </Button>
                          <button
                            className="btn-remove"
                            onClick={() => handleUncollect(item.id)}
                            title="取消收藏"
                          >
                            <HeartFilled />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Col>
              ))}
            </Row>
          ) : (
            <div className="empty-state">
              <div className="empty-icon"><HomeOutlined /></div>
              <div className="empty-title">还没有收藏的民宿</div>
              <div className="empty-desc">浏览民宿列表，点击爱心即可收藏心仪的民宿</div>
              <Button type="primary" size="large" onClick={() => navigate('/')} icon={<ArrowLeftOutlined />}>
                去浏览民宿
              </Button>
            </div>
          )}
        </Spin>
      </div>
    </div>
  );
};

export default MyCollections;
