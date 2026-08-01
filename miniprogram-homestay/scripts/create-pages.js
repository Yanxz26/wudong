const fs = require('fs');
const path = require('path');
const dir = 'F:/wudong-group3/miniprogram-homestay/pages';

function write(page, name, content) {
  const p = path.join(dir, page, name);
  fs.writeFileSync(p, content, 'utf-8');
}

// ========== detail ==========
write('detail', 'detail.json', '{"navigationBarTitleText":"民宿详情"}');
write('detail', 'detail.ts',
`import { homestayApi, collectApi } from '../../utils/api';

Page({
  data: { detail: null as any, reviews: [] as any[], tab: 0, collected: false, loading: true },

  onLoad(options: any) {
    const id = Number(options.id);
    if (!id) return;
    this.load(id);
    this.checkCollect(id);
  },

  async load(id: number) {
    try {
      const [detail, r] = await Promise.all([homestayApi.detail(id), homestayApi.reviews(id, 1)]);
      this.setData({ detail, reviews: r?.list || [], loading: false });
    } catch { this.setData({ loading: false }); }
  },

  checkCollect(id: number) {
    const favs: number[] = wx.getStorageSync('favorites') || [];
    this.setData({ collected: favs.includes(id) });
  },

  onTab(e: any) { this.setData({ tab: Number(e.currentTarget.dataset.tab) }); },

  async onCollect() {
    const { detail, collected } = this.data;
    let favs: number[] = wx.getStorageSync('favorites') || [];
    if (collected) {
      favs = favs.filter((id: number) => id !== detail.id);
      collectApi.remove(1, detail.id).catch(() => {});
      wx.showToast({ title: '已取消', icon: 'none' });
    } else {
      favs.push(detail.id);
      collectApi.add(1, detail.id).catch(() => {});
      wx.showToast({ title: '已收藏', icon: 'success' });
    }
    wx.setStorageSync('favorites', favs);
    this.setData({ collected: !collected });
  },

  onBook() { wx.navigateTo({ url: '/pages/book/book?id=' + this.data.detail.id }); },
  onBookRoom(e: any) {
    wx.navigateTo({ url: '/pages/book/book?id=' + this.data.detail.id + '&roomType=' + e.currentTarget.dataset.rid });
  },
  onPreview() {
    const urls = this.data.detail?.images?.map((img: any) => img.url) || [];
    wx.previewImage({ current: urls[0], urls });
  },
});`);

write('detail', 'detail.wxml',
`<view wx:if="{{!loading && detail}}" class="page-detail">
  <image class="cover" src="{{detail.coverImage}}" mode="aspectFill" bindtap="onPreview"/>
  <view class="body">
    <view class="title">{{detail.name}}</view>
    <view class="addr">{{detail.city}} {{detail.village}} {{detail.address}}</view>
    <view class="score">⭐ {{detail.avgRating}} ({{detail.reviewCount}}条评价)</view>
    <view class="actions">
      <view class="btn-collect {{collected ? 'on' : ''}}" bindtap="onCollect">{{collected ? '已收藏' : '收藏'}}</view>
      <view class="btn-book" bindtap="onBook">立即预订</view>
    </view>
    <view class="tabs">
      <view class="tab {{tab === 0 ? 'on' : ''}}" bindtap="onTab" data-tab="0">房型</view>
      <view class="tab {{tab === 1 ? 'on' : ''}}" bindtap="onTab" data-tab="1">评价({{detail.reviewCount}})</view>
      <view class="tab {{tab === 2 ? 'on' : ''}}" bindtap="onTab" data-tab="2">详情</view>
    </view>
    <view wx:if="{{tab === 0}}">
      <view class="room" wx:for="{{detail.roomTypes}}" wx:key="id">
        <view class="room-left"><view class="room-name">{{item.name}}</view><view class="room-meta">{{item.bedType}} {{item.maxGuests}}人 {{item.roomCount}}间</view></view>
        <view class="room-right"><view class="room-price"><text class="price">¥{{item.basePrice}}</text>/晚</view><view class="room-btn" bindtap="onBookRoom" data-rid="{{item.id}}">预订</view></view>
      </view>
    </view>
    <view wx:if="{{tab === 1}}">
      <view class="review" wx:for="{{reviews}}" wx:key="id">
        <view class="rev-head"><text class="rev-user">用户#{{item.userId}}</text><text class="rev-date">{{item.createdAt}}</text></view>
        <view class="rev-star">⭐{{item.rating}}</view><view class="rev-text">{{item.content}}</view>
        <view class="rev-reply" wx:if="{{item.merchantReply}}"><text class="rev-reply-tag">回复</text>{{item.merchantReply}}</view>
      </view>
    </view>
    <view wx:if="{{tab === 2}}">
      <view class="section-title">民宿介绍</view><view class="desc">{{detail.description}}</view>
      <view class="section-title">设施</view>
      <view class="tags"><text class="tag" wx:for="{{detail.facilities}}" wx:key="id">{{item.name}}</text></view>
      <block wx:if="{{detail.checkinRule}}"><view class="section-title">入住须知</view><view class="rule">入住: {{detail.checkinRule.checkInTime}} 退房: {{detail.checkinRule.checkOutTime}}</view></block>
    </view>
  </view>
</view>
<view wx:else class="empty"><text>加载中...</text></view>`);

write('detail', 'detail.wxss',
`.cover{width:100%;height:480rpx;}
.body{padding:24rpx;}
.title{font-size:38rpx;font-weight:700;margin-bottom:10rpx;color:#1a1a2e;}
.addr{font-size:24rpx;color:#8c8c8c;margin-bottom:8rpx;}
.score{font-size:26rpx;color:#666;margin-bottom:24rpx;}
.actions{display:flex;gap:16rpx;margin-bottom:32rpx;}
.btn-collect,.btn-book{flex:1;height:80rpx;line-height:80rpx;text-align:center;border-radius:16rpx;font-size:28rpx;}
.btn-collect{background:#fff;border:2rpx solid #eee;color:#666;}
.btn-collect.on{border-color:#E85D2F;color:#E85D2F;}
.btn-book{background:linear-gradient(135deg,#1F5FA8,#3A7BC8);color:#fff;}
.tabs{display:flex;gap:32rpx;border-bottom:2rpx solid #f0f0f0;margin-bottom:24rpx;}
.tab{font-size:28rpx;color:#8c8c8c;padding-bottom:12rpx;}
.tab.on{color:#1F5FA8;font-weight:600;border-bottom:4rpx solid #1F5FA8;margin-bottom:-2rpx;}
.room{display:flex;justify-content:space-between;align-items:center;padding:20rpx;background:#fafafa;border-radius:12rpx;margin-bottom:12rpx;}
.room-name{font-size:30rpx;font-weight:600;}
.room-meta{font-size:24rpx;color:#8c8c8c;margin-top:6rpx;}
.room-price{font-size:26rpx;margin-bottom:10rpx;}
.room-btn{height:56rpx;line-height:56rpx;padding:0 28rpx;background:#1F5FA8;color:#fff;border-radius:28rpx;font-size:24rpx;text-align:center;}
.review{padding:20rpx 0;border-bottom:1rpx solid #f0f0f0;}
.rev-head{display:flex;justify-content:space-between;margin-bottom:8rpx;}
.rev-user{font-size:26rpx;font-weight:600;}
.rev-date{font-size:22rpx;color:#ccc;}
.rev-star{font-size:24rpx;margin-bottom:8rpx;}
.rev-text{font-size:26rpx;line-height:1.7;color:#595959;}
.rev-reply{margin-top:12rpx;padding:14rpx;background:#f0f5ff;border-radius:8rpx;font-size:24rpx;}
.rev-reply-tag{font-weight:600;color:#1F5FA8;margin-right:8rpx;}
.section-title{font-size:30rpx;font-weight:600;margin:24rpx 0 12rpx;}
.desc{font-size:28rpx;line-height:1.8;color:#595959;}
.tags{display:flex;flex-wrap:wrap;gap:8rpx;}
.tag{padding:6rpx 16rpx;background:#e6f0ff;color:#1F5FA8;border-radius:6rpx;font-size:24rpx;}
.rule{font-size:26rpx;color:#595959;padding:16rpx;background:#fafafa;border-radius:8rpx;}
.empty{display:flex;justify-content:center;padding:100rpx 0;color:#8c8c8c;}`);

console.log('detail done');
