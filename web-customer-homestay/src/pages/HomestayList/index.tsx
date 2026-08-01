import React, { useEffect, useState, useMemo } from 'react';
import { Row, Col, Input, Select, DatePicker, Slider, Button, Pagination, Spin, Tag } from 'antd';
import { SearchOutlined, EnvironmentOutlined, StarFilled, HeartOutlined, HeartFilled, HomeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { getHomestayList, getFilterOptions, type HomestaySummary } from '@api/lodging';
import { useFilterStore } from '@store/useFilterStore';
import { useFavoriteStore } from '@store/useFavoriteStore';
import './index.less';

const { RangePicker } = DatePicker;

/** 热门目的地快捷标签 */
const HOT_DESTINATIONS = [
  { label: '🏔️ 黔东南', city: '黔东南苗族侗族自治州' },
  { label: '🌿 黔南', city: '黔南布依族苗族自治州' },
  { label: '⛰️ 黔西南', city: '黔西南布依族苗族自治州' },
  { label: '🏯 贵阳', city: '贵阳市' },
  { label: '💧 安顺', city: '安顺市' },
  { label: '♨️ 铜仁', city: '铜仁市' },
];

const HomestayList: React.FC = () => {
  const navigate = useNavigate();
  const filters = useFilterStore();
  const favStore = useFavoriteStore();
  const [list, setList] = useState<HomestaySummary[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const [filterTree, setFilterTree] = useState<Record<string, Record<string, string[]>>>({});

  useEffect(() => {
    getFilterOptions().then(setFilterTree).catch(() => {});
    favStore.init();
  }, []);

  const cities = useMemo(() => Object.keys(filterTree), [filterTree]);

  const districts = useMemo(() => {
    if (!filters.city || !filterTree[filters.city]) return [];
    return Object.keys(filterTree[filters.city]);
  }, [filters.city, filterTree]);

  const villages = useMemo(() => {
    if (!filters.city || !filters.district || !filterTree[filters.city]?.[filters.district]) return [];
    return filterTree[filters.city][filters.district];
  }, [filters.city, filters.district, filterTree]);

  const fetchList = async () => {
    setLoading(true);
    try {
      const params: Record<string, any> = {
        page, pageSize: 12,
        city: filters.city || undefined,
        district: filters.district || undefined,
        village: filters.village || undefined,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        guests: filters.guests,
        keyword: filters.keyword || undefined,
        sort: filters.sort !== 'default' ? filters.sort : undefined,
        checkIn: filters.checkIn || undefined,
        checkOut: filters.checkOut || undefined,
      };
      const result = await getHomestayList(params);
      setList(result.list);
      setTotal(result.total);
    } catch (err) {
      console.error('获取民宿列表失败', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchList(); }, [page, filters]);

  const handleSearch = () => { setPage(1); fetchList(); };

  /** 渲染单个卡片 */
  const renderCard = (item: HomestaySummary) => (
    <Col key={item.id} xs={24} sm={12} lg={8} xl={6}>
      <div className="homestay-card" onClick={() => navigate(`/homestay/${item.id}`)}>
        {/* 封面图 */}
        <div className="card-cover">
          <img
            alt={item.name}
            src={item.coverImage || ''}
            onError={e => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
          <div className="cover-overlay" />
          <button
            className={`btn-favorite ${favStore.isFavorite(item.id) ? 'active' : ''}`}
            onClick={async e => {
              e.stopPropagation();
              await favStore.toggle(item.id);
            }}
          >
            {favStore.isFavorite(item.id) ? <HeartFilled /> : <HeartOutlined />}
          </button>
          <div className="cover-tags">
            <Tag color="#1F5FA8">{item.village || item.district}</Tag>
          </div>
          <div className="rating-badge">
            <StarFilled className="star-icon" />
            <span>{item.avgRating}</span>
          </div>
        </div>

        {/* 信息区 */}
        <div className="card-info">
          <div className="card-name-row">
            <span className="card-name">{item.name}</span>
          </div>
          <div className="card-location">
            <EnvironmentOutlined />
            <span>{item.address || `${item.city} · ${item.district}`}</span>
          </div>
          <div className="card-features">
            <span className="feature-tag">WiFi</span>
            <span className="feature-tag">含早</span>
            <span className="feature-tag">停车</span>
          </div>
          <div className="card-divider" />
          <div className="card-footer">
            <div className="price-block">
              <span className="currency">¥</span>
              <span className="amount">{item.minPrice || '?'}</span>
              <span className="unit">/晚起</span>
            </div>
            <span className="review-hint">{item.reviewCount}条评价</span>
          </div>
        </div>
      </div>
    </Col>
  );

  return (
    <div className="homestay-list-page">
      {/* ========== 顶部沉浸式Banner ========== */}
      <div className="hero-banner">
        <div className="hero-content">
          <div className="hero-badge">WUDONG CULTURAL TOURISM</div>
          <h1>贵州苗寨民宿</h1>
          <p className="hero-subtitle">在吊脚楼中醒来，听苗岭晨歌，品山间云雾</p>

          <div className="hero-stats">
            <div className="stat-item">
              <div className="stat-num">{total || '—'}</div>
              <div className="stat-label">精品民宿</div>
            </div>
            <div className="stat-item">
              <div className="stat-num">6</div>
              <div className="stat-label">目的地</div>
            </div>
            <div className="stat-item">
              <div className="stat-num">18+</div>
              <div className="stat-label">村寨部落</div>
            </div>
          </div>

          {/* 搜索栏 — 玻璃拟态 */}
          <div className="search-bar-wrapper">
            <div className="search-bar">
              <Input
                prefix={<SearchOutlined />}
                placeholder="搜索民宿名称、村寨、关键词..."
                value={filters.keyword}
                onChange={e => filters.setFilter('keyword', e.target.value)}
                onPressEnter={handleSearch}
                allowClear
              />
              <Select
                placeholder="目的地"
                value={filters.city || undefined}
                onChange={v => { filters.setFilter('city', v || ''); filters.setFilter('district', ''); filters.setFilter('village', ''); }}
                allowClear
                options={cities.map(c => ({ label: c, value: c }))}
              />
              <Select
                placeholder="区县"
                value={filters.district || undefined}
                onChange={v => { filters.setFilter('district', v || ''); filters.setFilter('village', ''); }}
                allowClear
                disabled={!filters.city}
                options={districts.map(d => ({ label: d, value: d }))}
              />
              <RangePicker
                placeholder={['入住', '离店']}
                onChange={(dates) => {
                  filters.setFilter('checkIn', dates?.[0]?.format('YYYY-MM-DD') || '');
                  filters.setFilter('checkOut', dates?.[1]?.format('YYYY-MM-DD') || '');
                }}
              />
              <Button className="btn-search" type="primary" onClick={handleSearch} icon={<SearchOutlined />}>
                探索民宿
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* ========== 内容区域 ========== */}
      <div className="content-area">
        {/* 热门目的地快捷标签 */}
        <div className="quick-filters">
          <span className="quick-label">热门目的地</span>
          <span
            className={`quick-tag ${!filters.city ? 'active' : ''}`}
            onClick={() => { filters.setFilter('city', ''); filters.setFilter('district', ''); }}
          >
            全部
          </span>
          {HOT_DESTINATIONS.map(d => (
            <span
              key={d.city}
              className={`quick-tag ${filters.city === d.city ? 'active' : ''}`}
              onClick={() => { filters.setFilter('city', d.city); filters.setFilter('district', ''); }}
            >
              {d.label}
            </span>
          ))}
        </div>

        {/* 筛选工具栏 */}
        <div className="filter-bar">
          <div className="filter-left">
            <span className="price-label">价格区间</span>
            <Slider
              range
              min={0}
              max={2000}
              step={50}
              defaultValue={[0, 2000]}
              style={{ width: 180 }}
              onChange={([min, max]) => {
                filters.setFilter('minPrice', min);
                filters.setFilter('maxPrice', max);
              }}
              tooltip={{ formatter: (v) => `¥${v}` }}
            />
            <Select
              value={filters.sort}
              onChange={v => filters.setFilter('sort', v)}
              style={{ width: 130 }}
              variant="borderless"
              options={[
                { label: '📊 默认排序', value: 'default' },
                { label: '💰 价格低→高', value: 'price_asc' },
                { label: '💎 价格高→低', value: 'price_desc' },
                { label: '⭐ 评分最高', value: 'rating_desc' },
              ]}
            />
          </div>
          <div className="filter-right">
            <span className="result-count">
              共找到 <strong>{total}</strong> 家民宿
            </span>
          </div>
        </div>

        {/* 卡片网格 */}
        <div className="card-grid">
          <Spin spinning={loading}>
            {list.length > 0 ? (
              <Row gutter={[20, 20]}>{list.map(renderCard)}</Row>
            ) : (
              <div className="empty-custom">
                <div className="empty-icon"><HomeOutlined /></div>
                <div className="empty-text">暂无符合条件的民宿，换个条件试试</div>
                <Button onClick={() => { filters.resetFilters(); setPage(1); }}>
                  清除所有筛选
                </Button>
              </div>
            )}
          </Spin>
        </div>

        {/* 分页 */}
        {total > 0 && (
          <div className="pagination-wrap">
            <Pagination
              current={page}
              total={total}
              pageSize={12}
              onChange={setPage}
              showTotal={t => `共 ${t} 家民宿`}
              showSizeChanger={false}
              size="small"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default HomestayList;
