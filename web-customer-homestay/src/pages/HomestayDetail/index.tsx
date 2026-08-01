import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Row, Col, Image, Tabs, Tag, Rate, Button, Spin, Empty, Space, Divider, Carousel, Avatar } from 'antd';
import {
  EnvironmentOutlined, HeartOutlined, HeartFilled, ClockCircleOutlined,
  StarFilled, UserOutlined, HomeOutlined, CheckCircleOutlined,
  ArrowLeftOutlined, ShareAltOutlined, WifiOutlined, CarOutlined,
  CoffeeOutlined, EyeOutlined,
} from '@ant-design/icons';
import { getHomestayDetail, getReviews, type HomestayDetail as DetailType, type ReviewItem } from '@api/lodging';
import { useFavoriteStore } from '@store/useFavoriteStore';
import './index.less';

const facilityIconMap: Record<string, React.ReactNode> = {
  wifi: <WifiOutlined />, 网络: <WifiOutlined />,
  car: <CarOutlined />, 停车: <CarOutlined />, 交通: <CarOutlined />,
  coffee: <CoffeeOutlined />, 餐饮: <CoffeeOutlined />, 早餐: <CoffeeOutlined />,
  eye: <EyeOutlined />, 景观: <EyeOutlined />,
};

const HomestayDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const favStore = useFavoriteStore();
  const [detail, setDetail] = useState<DetailType | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [reviewTotal, setReviewTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);

  const homestayId = Number(id);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      getHomestayDetail(homestayId),
      getReviews(homestayId, 1, 10),
    ]).then(([d, r]) => {
      setDetail(d);
      setReviews(r.list || []);
      setReviewTotal(r.total || 0);
    }).catch(() => {})
      .finally(() => setLoading(false));
    favStore.init();
  }, [id]);

  // 房型最低价
  const minPrice = useMemo(() => {
    if (!detail?.roomTypes?.length) return detail?.minPrice;
    return Math.min(...detail.roomTypes.map(r => r.basePrice));
  }, [detail]);

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '200px auto' }} />;
  if (!detail) return <Empty description="民宿不存在" style={{ padding: '120px 0' }} />;

  const allImages = detail.images?.length > 0
    ? detail.images.map(img => img.url)
    : [detail.coverImage].filter(Boolean);

  return (
    <div className="detail-page">
      {/* 返回按钮 */}
      <div className="detail-topbar">
        <button className="back-link" onClick={() => navigate(-1)}>
          <ArrowLeftOutlined /> 返回列表
        </button>
        <Space size={12}>
          <Button icon={<ShareAltOutlined />} shape="circle" />
          <Button
            icon={favStore.isFavorite(homestayId) ? <HeartFilled style={{ color: '#E85D2F' }} /> : <HeartOutlined />}
            shape="circle"
            onClick={() => favStore.toggle(homestayId)}
          />
        </Space>
      </div>

      {/* 图片画廊 */}
      {allImages.length > 0 && (
        <div className="detail-gallery">
          <div className="gallery-main" onClick={() => setActiveImg((activeImg + 1) % allImages.length)}>
            <Image src={allImages[activeImg]} alt={detail.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              preview={{ mask: '点击查看大图' }} />
          </div>
          <div className="gallery-thumbs">
            {allImages.slice(0, 4).map((url, i) => (
              <div key={i} className={`thumb ${i === activeImg ? 'active' : ''}`}
                onClick={() => setActiveImg(i)}>
                <img src={url} alt="" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 主体内容 */}
      <div className="detail-body">
        <Row gutter={40}>
          {/* 左侧：信息区 */}
          <Col xs={24} lg={16}>
            {/* 标题 */}
            <div className="detail-title-section">
              <div className="title-tags">
                <Tag color="#1F5FA8">{detail.city}</Tag>
                {detail.village && <Tag>{detail.village}</Tag>}
                {detail.district && <Tag>{detail.district}</Tag>}
              </div>
              <h1>{detail.name}</h1>
              <div className="title-meta">
                <Space size={16}>
                  <span><EnvironmentOutlined /> {detail.city} · {detail.village || detail.district}</span>
                  <span className="meta-divider">|</span>
                  <span>
                    <StarFilled style={{ color: '#fadb14' }} /> {detail.avgRating}
                    <span style={{ color: '#8c8c8c', marginLeft: 4 }}>({detail.reviewCount}条评价)</span>
                  </span>
                </Space>
              </div>
            </div>

            <Divider />

            {/* 民宿介绍 */}
            <div className="detail-section">
              <h3>🏡 民宿介绍</h3>
              <p className="detail-desc">{detail.description || '位于贵州苗寨的传统吊脚楼民宿，体验原生态苗族文化。'}</p>
            </div>

            {/* 设施 */}
            {detail.facilities?.length > 0 && (
              <div className="detail-section">
                <h3>🛋️ 民宿设施</h3>
                <div className="facility-grid">
                  {detail.facilities.map(f => (
                    <div key={f.id} className="facility-item">
                      <span className="facility-icon">{facilityIconMap[f.icon] || <CheckCircleOutlined />}</span>
                      <span className="facility-name">{f.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Divider />

            {/* 房型列表 */}
            <div className="detail-section">
              <h3>🛏️ 可选房型</h3>
              <div className="room-list">
                {detail.roomTypes?.map(room => (
                  <div key={room.id} className="room-card">
                    <Row gutter={20} align="middle">
                      <Col xs={24} sm={6}>
                        <div className="room-img">
                          {room.images?.[0]
                            ? <Image src={room.images[0]} alt={room.name} style={{ borderRadius: 10, width: '100%', aspectRatio: '4/3', objectFit: 'cover' }} />
                            : <div className="room-img-placeholder"><HomeOutlined /></div>
                          }
                        </div>
                      </Col>
                      <Col xs={24} sm={12}>
                        <h4 className="room-name">{room.name}</h4>
                        <Space size={6} wrap style={{ marginBottom: 8 }}>
                          <Tag>{room.bedType || '标准'}</Tag>
                          {room.areaSqm && <Tag>{room.areaSqm}㎡</Tag>}
                          {room.floor && <Tag>{room.floor}</Tag>}
                          {room.hasWindow ? <Tag color="green">有窗</Tag> : null}
                        </Space>
                        <div className="room-meta">
                          最多 {room.maxGuests} 人 · 共 {room.roomCount} 间
                          {room.facilities?.length > 0 && (
                            <span> · {room.facilities.slice(0, 3).join('、')}</span>
                          )}
                        </div>
                      </Col>
                      <Col xs={24} sm={6} style={{ textAlign: 'right' }}>
                        <div className="room-price">
                          <span className="currency">¥</span>
                          <span className="amount">{room.basePrice}</span>
                          <span className="unit">/晚起</span>
                        </div>
                        <Button type="primary" size="large" block style={{ marginTop: 12 }}
                          onClick={() => navigate(`/book/${detail.id}?roomType=${room.id}`)}>
                          预订此房型
                        </Button>
                      </Col>
                    </Row>
                  </div>
                ))}
              </div>
            </div>

            <Divider />

            {/* 入住规则 */}
            {detail.checkinRule && (
              <div className="detail-section">
                <h3>📋 入住须知</h3>
                <Row gutter={[16, 12]}>
                  <Col span={8}><div className="rule-item"><ClockCircleOutlined /> 入住: {detail.checkinRule.checkInTime || '14:00'}</div></Col>
                  <Col span={8}><div className="rule-item"><ClockCircleOutlined /> 退房: {detail.checkinRule.checkOutTime || '12:00'}</div></Col>
                  <Col span={8}><div className="rule-item">{detail.checkinRule.acceptPets ? '🐕' : '🚫'} {detail.checkinRule.acceptPets ? '可带宠物' : '不可带宠物'}</div></Col>
                </Row>
                {detail.checkinRule.cancellationPolicy && (
                  <div className="cancel-policy" style={{ marginTop: 12 }}>📌 取消政策：{detail.checkinRule.cancellationPolicy}</div>
                )}
              </div>
            )}

            <Divider />

            {/* 评价区 */}
            <div className="detail-section">
              <h3>💬 住客评价 ({reviewTotal})</h3>
              {reviews.length > 0 ? (
                <div className="review-list">
                  {reviews.map(r => (
                    <div key={r.id} className="review-item">
                      <div className="review-header">
                        <Space>
                          <Avatar icon={<UserOutlined />} size={32} />
                          <div>
                            <div className="review-user">用户#{r.userId}</div>
                            <Rate disabled value={r.rating} count={5} style={{ fontSize: 12 }} />
                          </div>
                        </Space>
                        <span className="review-date">{r.createdAt?.slice(0, 10)}</span>
                      </div>
                      <p className="review-content">{r.content}</p>
                      {r.images?.length > 0 && (
                        <Space size={8}>{r.images.map((url, i) =>
                          <Image key={i} src={url} width={80} height={80} style={{ objectFit: 'cover', borderRadius: 6 }} />
                        )}</Space>
                      )}
                      {r.merchantReply && (
                        <div className="review-reply">
                          <strong>🏠 民宿回复：</strong>{r.merchantReply}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ color: '#8c8c8c', padding: '20px 0' }}>暂无评价，成为第一个评价的人吧</div>
              )}
            </div>
          </Col>

          {/* 右侧：预订卡片 */}
          <Col xs={24} lg={8}>
            <div className="booking-sidebar">
              <div className="sidebar-price">
                <span className="currency">¥</span>
                <span className="amount">{minPrice || '?'}</span>
                <span className="unit">/晚起</span>
              </div>

              <div className="sidebar-info">
                <div className="info-row">
                  <StarFilled style={{ color: '#fadb14' }} />
                  <span><strong>{detail.avgRating}</strong> · {detail.reviewCount}条评价</span>
                </div>
                <div className="info-row">
                  <EnvironmentOutlined />
                  <span>{detail.city} · {detail.village || detail.district}</span>
                </div>
              </div>

              <Button type="primary" size="large" block style={{ height: 50, fontSize: 16, fontWeight: 600, marginBottom: 12 }}
                onClick={() => navigate(`/book/${detail.id}`)}>
                立即预订
              </Button>

              <Button block size="large"
                icon={favStore.isFavorite(homestayId) ? <HeartFilled style={{ color: '#E85D2F' }} /> : <HeartOutlined />}
                onClick={() => favStore.toggle(homestayId)}>
                {favStore.isFavorite(homestayId) ? '已收藏' : '收藏民宿'}
              </Button>

              <Divider style={{ margin: '16px 0' }} />

              <div className="sidebar-features">
                {detail.checkinRule && (
                  <>
                    <div className="sf-item"><CheckCircleOutlined style={{color:'#52c41a'}} /> 入住 {detail.checkinRule.checkInTime || '14:00'}</div>
                    <div className="sf-item"><CheckCircleOutlined style={{color:'#52c41a'}} /> 退房 {detail.checkinRule.checkOutTime || '12:00'}</div>
                  </>
                )}
                <div className="sf-item"><CheckCircleOutlined style={{color:'#52c41a'}} /> 免费取消</div>
                <div className="sf-item"><CheckCircleOutlined style={{color:'#52c41a'}} /> 无需押金</div>
              </div>
            </div>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default HomestayDetailPage;
