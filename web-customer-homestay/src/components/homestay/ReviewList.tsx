import React, { useEffect, useState } from 'react';
import { List, Rate, Avatar, Image, Tag, Space, Pagination, Empty } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import { getReviews, type ReviewItem } from '@api/lodging';
import dayjs from 'dayjs';

interface Props {
  homestayId: number;
}

const ReviewList: React.FC<Props> = ({ homestayId }) => {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    getReviews(homestayId, page, 10)
      .then(r => { setReviews(r.list); setTotal(r.total); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [homestayId, page]);

  if (reviews.length === 0 && !loading) {
    return <Empty description="暂无评价" />;
  }

  return (
    <div>
      <List
        loading={loading}
        dataSource={reviews}
        renderItem={item => (
          <List.Item key={item.id}>
            <div style={{ width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                <Avatar icon={<UserOutlined />} />
                <div>
                  <div>用户{item.userId}</div>
                  <Rate disabled value={item.rating} count={5} style={{ fontSize: 14 }} />
                </div>
                <span style={{ marginLeft: 'auto', color: '#8c8c8c', fontSize: 12 }}>
                  {dayjs(item.createdAt).format('YYYY-MM-DD')}
                </span>
              </div>
              {item.content && <p style={{ lineHeight: 1.6, marginBottom: 8 }}>{item.content}</p>}
              {item.images?.length > 0 && (
                <Space size={8} style={{ marginBottom: 8 }}>
                  {item.images.map((url, i) => (
                    <Image key={i} src={url} width={80} height={80} style={{ borderRadius: 4, objectFit: 'cover' }} />
                  ))}
                </Space>
              )}
              {item.merchantReply && (
                <div style={{ background: '#f6f8fa', padding: 12, borderRadius: 8, marginTop: 8 }}>
                  <Tag color="#1F5FA8">商家回复</Tag>
                  <span>{item.merchantReply}</span>
                </div>
              )}
            </div>
          </List.Item>
        )}
      />
      {total > 10 && (
        <Pagination current={page} total={total} pageSize={10} onChange={setPage} style={{ textAlign: 'center', marginTop: 16 }} />
      )}
    </div>
  );
};

export default ReviewList;
