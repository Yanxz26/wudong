const fs = require('fs');
const path = require('path');
const dir = 'F:/wudong-group3/miniprogram-homestay/pages';

function write(page, name, content) {
  const p = path.join(dir, page, name);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content, 'utf-8');
  console.log('  ' + page + '/' + name);
}

// ============================================================
// 1. detail (民宿详情)
// ============================================================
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
console.log('1/6 detail');

// ============================================================
// 2. book (预订)
// ============================================================
write('book', 'book.json', '{"navigationBarTitleText":"预订民宿"}');
write('book', 'book.ts',
`import { bookApi } from '../../utils/api';

Page({
  data: { id: 0, roomTypeId: 0, checkIn: '', checkOut: '', guestCount: 2, guestName: '', guestPhone: '', preview: null as any, step: 0, result: null as any },

  onLoad(options: any) {
    this.setData({ id: Number(options.id) || 0, roomTypeId: Number(options.roomType) || 0 });
  },

  onCheckInChange(e: any) { this.setData({ checkIn: e.detail.value }); },
  onCheckOutChange(e: any) { this.setData({ checkOut: e.detail.value }); },
  onNameInput(e: any) { this.setData({ guestName: e.detail.value }); },
  onPhoneInput(e: any) { this.setData({ guestPhone: e.detail.value }); },

  async onPreview() {
    if (!this.data.checkIn || !this.data.checkOut) { wx.showToast({ title: '请选择日期', icon: 'none' }); return; }
    try {
      const preview = await bookApi.preview({ roomTypeId: this.data.roomTypeId || 1, checkIn: this.data.checkIn, checkOut: this.data.checkOut, guestCount: this.data.guestCount });
      this.setData({ preview, step: preview.available ? 1 : 0 });
      if (!preview.available) wx.showToast({ title: '库存不足', icon: 'none' });
    } catch { wx.showToast({ title: '计算失败', icon: 'none' }); }
  },

  async onSubmit() {
    if (!this.data.guestName || !this.data.guestPhone) { wx.showToast({ title: '请填写信息', icon: 'none' }); return; }
    try {
      const result = await bookApi.submit({ userId: 1, roomTypeId: this.data.roomTypeId || 1, homestayId: this.data.id, checkIn: this.data.checkIn, checkOut: this.data.checkOut, guestCount: this.data.guestCount, guestInfo: { name: this.data.guestName, phone: this.data.guestPhone } });
      const orders = wx.getStorageSync('orders') || [];
      orders.unshift({ ...result, checkIn: this.data.checkIn, checkOut: this.data.checkOut, createdAt: new Date().toISOString() });
      wx.setStorageSync('orders', orders);
      this.setData({ result, step: 2 });
    } catch { wx.showToast({ title: '预订失败', icon: 'none' }); }
  },

  onGoOrders() { wx.switchTab({ url: '/pages/orders/orders' }); },
  onGoHome() { wx.switchTab({ url: '/pages/index/index' }); },
});`);

write('book', 'book.wxml',
`<view class="page-book">
  <view wx:if="{{step === 2 && result}}" class="success">
    <view class="success-icon">✅</view>
    <view class="success-title">预订成功!</view>
    <view class="success-sn">订单号: {{result.orderSn}}</view>
    <view class="success-price">¥{{result.totalPrice}}</view>
    <view class="success-btns">
      <view class="btn-go" bindtap="onGoOrders">查看订单</view>
      <view class="btn-go primary" bindtap="onGoHome">继续浏览</view>
    </view>
  </view>
  <view wx:else>
    <view class="steps">
      <text class="step {{step >= 0 ? 'on' : ''}}">日期</text><text class="step-line">→</text>
      <text class="step {{step >= 1 ? 'on' : ''}}">信息</text><text class="step-line">→</text>
      <text class="step {{step >= 2 ? 'on' : ''}}">完成</text>
    </view>
    <view wx:if="{{step === 0}}" class="form">
      <view class="form-item"><text class="label">入住日期</text><picker mode="date" bindchange="onCheckInChange"><view class="picker">{{checkIn || '请选择'}}</view></picker></view>
      <view class="form-item"><text class="label">离店日期</text><picker mode="date" bindchange="onCheckOutChange"><view class="picker">{{checkOut || '请选择'}}</view></picker></view>
      <view class="form-item"><text class="label">人数</text><input class="input" type="number" value="{{guestCount}}"/></view>
      <view class="btn-submit" bindtap="onPreview">查看价格</view>
      <view wx:if="{{preview && preview.available}}" class="preview"><text>{{preview.nights}}晚 · <text class="price">¥{{preview.totalPrice}}</text></text></view>
    </view>
    <view wx:if="{{step === 1}}" class="form">
      <view class="preview"><text>{{checkIn}} ~ {{checkOut}} · {{preview.nights}}晚 · <text class="price">¥{{preview.totalPrice}}</text></text></view>
      <view class="form-item"><text class="label">入住人</text><input class="input" placeholder="姓名" value="{{guestName}}" bindinput="onNameInput"/></view>
      <view class="form-item"><text class="label">手机号</text><input class="input" type="number" placeholder="手机号" value="{{guestPhone}}" bindinput="onPhoneInput"/></view>
      <view class="actions"><view class="btn-back" bindtap="onPreview">返回</view><view class="btn-submit" bindtap="onSubmit">提交预订</view></view>
    </view>
  </view>
</view>`);

write('book', 'book.wxss',
`.page-book{padding:24rpx;min-height:100vh;}
.success{text-align:center;padding:80rpx 40rpx;}
.success-icon{font-size:80rpx;margin-bottom:20rpx;}
.success-title{font-size:40rpx;font-weight:700;margin-bottom:16rpx;}
.success-sn{font-size:26rpx;color:#8c8c8c;margin-bottom:8rpx;}
.success-price{font-size:48rpx;font-weight:700;color:#E85D2F;margin-bottom:40rpx;}
.success-btns{display:flex;gap:16rpx;}
.btn-go{flex:1;height:80rpx;line-height:80rpx;border-radius:16rpx;background:#f5f5f5;font-size:28rpx;}
.btn-go.primary{background:linear-gradient(135deg,#1F5FA8,#3A7BC8);color:#fff;}
.steps{display:flex;justify-content:center;align-items:center;gap:16rpx;margin-bottom:40rpx;font-size:26rpx;}
.step{color:#ccc;}.step.on{color:#1F5FA8;font-weight:600;}
.step-line{color:#ccc;}
.form{padding:20rpx 0;}
.form-item{margin-bottom:24rpx;}
.label{display:block;font-size:28rpx;font-weight:600;margin-bottom:8rpx;}
.input,.picker{width:100%;height:80rpx;background:#fff;border-radius:12rpx;padding:0 20rpx;font-size:28rpx;box-sizing:border-box;}
.picker{line-height:80rpx;color:#8c8c8c;}
.btn-submit{width:100%;height:80rpx;line-height:80rpx;text-align:center;background:linear-gradient(135deg,#1F5FA8,#3A7BC8);color:#fff;border-radius:16rpx;font-size:28rpx;margin-top:20rpx;}
.btn-back{flex:1;height:80rpx;line-height:80rpx;text-align:center;background:#f5f5f5;border-radius:16rpx;font-size:28rpx;}
.actions{display:flex;gap:16rpx;margin-top:20rpx;}
.preview{padding:20rpx;background:#f0f5ff;border-radius:12rpx;text-align:center;margin-bottom:20rpx;}
.price{color:#E85D2F;font-weight:700;}`);
console.log('2/6 book');

// ============================================================
// 3. orders (订单列表)
// ============================================================
write('orders', 'orders.json', '{"navigationBarTitleText":"我的订单"}');
write('orders', 'orders.ts',
`Page({
  data: { orders: [] as any[], tab: 'all', loading: false },

  onShow() {
    const orders = wx.getStorageSync('orders') || [];
    this.setData({ orders: orders.reverse() });
  },

  onTab(e: any) { this.setData({ tab: e.currentTarget.dataset.key }); },

  onDetail(e: any) {
    const order = this.data.orders[e.currentTarget.dataset.index];
    wx.setStorageSync('currentOrder', order);
    wx.navigateTo({ url: '/pages/order-detail/detail' });
  },
});`);

write('orders', 'orders.wxml',
`<view class="page-orders">
  <view class="tabs">
    <view class="tab {{tab === 'all' ? 'on' : ''}}" bindtap="onTab" data-key="all">全部</view>
    <view class="tab {{tab === 'pending' ? 'on' : ''}}" bindtap="onTab" data-key="pending">待支付</view>
    <view class="tab {{tab === 'paid' ? 'on' : ''}}" bindtap="onTab" data-key="paid">已支付</view>
    <view class="tab {{tab === 'completed' ? 'on' : ''}}" bindtap="onTab" data-key="completed">已完成</view>
  </view>
  <view wx:if="{{orders.length > 0}}">
    <view class="card" wx:for="{{orders}}" wx:key="orderSn" wx:if="{{tab === 'all' || item.status === tab}}" bindtap="onDetail" data-index="{{index}}">
      <view class="card-head"><text class="sn">{{item.orderSn}}</text><text class="status {{item.status}}">{{item.status === 'pending' ? '待支付' : (item.status === 'paid' ? '已支付' : '已完成')}}</text></view>
      <view class="card-body"><text>{{item.checkIn}} ~ {{item.checkOut}}</text></view>
      <view class="card-foot"><text class="price">¥{{item.totalPrice || item.totalAmount}}</text><text class="link">详情 ›</text></view>
    </view>
  </view>
  <view wx:else class="empty"><text class="empty-icon">📋</text><text>暂无订单</text><text class="sub">预订民宿后订单将显示在这里</text></view>
</view>`);

write('orders', 'orders.wxss',
`.page-orders{padding:24rpx;}
.tabs{display:flex;gap:16rpx;margin-bottom:24rpx;}
.tab{padding:10rpx 24rpx;border-radius:20rpx;font-size:24rpx;background:#fff;color:#666;}
.tab.on{background:#1F5FA8;color:#fff;}
.card{background:#fff;border-radius:12rpx;padding:20rpx;margin-bottom:16rpx;box-shadow:0 2rpx 8rpx rgba(0,0,0,0.04);}
.card-head{display:flex;justify-content:space-between;margin-bottom:12rpx;}
.sn{font-size:22rpx;color:#8c8c8c;font-family:monospace;}
.status{font-size:24rpx;}.status.pending{color:#fa8c16;}.status.paid{color:#1890ff;}.status.completed{color:#52c41a;}
.card-body{font-size:26rpx;color:#595959;margin-bottom:12rpx;}
.card-foot{display:flex;justify-content:space-between;align-items:center;}
.price{font-size:32rpx;color:#E85D2F;font-weight:700;}
.link{font-size:24rpx;color:#1F5FA8;}
.empty{display:flex;flex-direction:column;align-items:center;padding:100rpx 0;color:#8c8c8c;}
.empty-icon{font-size:64rpx;margin-bottom:16rpx;}
.sub{font-size:24rpx;margin-top:8rpx;}`);
console.log('3/6 orders');

// ============================================================
// 4. collect (收藏)
// ============================================================
write('collect', 'collect.json', '{"navigationBarTitleText":"我的收藏"}');
write('collect', 'collect.ts',
`import { homestayApi, collectApi } from '../../utils/api';

Page({
  data: { list: [] as any[], loading: false },

  onShow() { this.load(); },

  async load() {
    this.setData({ loading: true });
    try {
      const result = await collectApi.list(1, 1);
      const list = (result.list || []).map((item: any) => item.homestay || item);
      this.setData({ list });
    } catch {
      // 降级：从本地收藏ID加载
      const favIds: number[] = wx.getStorageSync('favorites') || [];
      if (favIds.length === 0) { this.setData({ list: [], loading: false }); return; }
      try {
        const all = await homestayApi.list({ page: 1, pageSize: 100 });
        this.setData({ list: all.list.filter((h: any) => favIds.includes(h.id)) });
      } catch { this.setData({ list: [] }); }
    } finally { this.setData({ loading: false }); }
  },

  onCard(e: any) { wx.navigateTo({ url: '/pages/detail/detail?id=' + e.currentTarget.dataset.id }); },

  async onRemove(e: any) {
    const id = e.currentTarget.dataset.id;
    let favs: number[] = wx.getStorageSync('favorites') || [];
    favs = favs.filter((fid: number) => fid !== id);
    wx.setStorageSync('favorites', favs);
    collectApi.remove(1, id).catch(() => {});
    this.setData({ list: this.data.list.filter((h: any) => h.id !== id) });
    wx.showToast({ title: '已取消', icon: 'none' });
  },
});`);

write('collect', 'collect.wxml',
`<view class="page-collect">
  <view wx:if="{{list.length > 0}}">
    <view class="card" wx:for="{{list}}" wx:key="id" bindtap="onCard" data-id="{{item.id}}">
      <image class="card-img" src="{{item.coverImage}}" mode="aspectFill" lazy-load/>
      <view class="card-info">
        <view class="card-name">{{item.name}}</view>
        <view class="card-addr">{{item.city}} {{item.village}}</view>
        <view class="card-foot">
          <view><text class="price">¥{{item.minPrice}}</text><text class="unit">/晚起</text></view>
          <view class="btn-remove" catchtap="onRemove" data-id="{{item.id}}">取消收藏</view>
        </view>
      </view>
    </view>
  </view>
  <view wx:else class="empty"><text class="empty-icon">💝</text><text>还没有收藏</text><text class="sub">浏览民宿列表，点击收藏</text></view>
</view>`);

write('collect', 'collect.wxss',
`.page-collect{padding:24rpx;}
.card{background:#fff;border-radius:16rpx;overflow:hidden;margin-bottom:20rpx;box-shadow:0 4rpx 16rpx rgba(0,0,0,0.05);}
.card-img{width:100%;height:300rpx;}
.card-info{padding:20rpx;}
.card-name{font-size:32rpx;font-weight:600;margin-bottom:8rpx;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.card-addr{font-size:24rpx;color:#8c8c8c;margin-bottom:14rpx;}
.card-foot{display:flex;justify-content:space-between;align-items:center;}
.price{font-size:36rpx;color:#E85D2F;font-weight:700;}
.unit{font-size:22rpx;color:#8c8c8c;margin-left:4rpx;}
.btn-remove{font-size:22rpx;color:#E85D2F;padding:6rpx 16rpx;background:#fff5f5;border-radius:20rpx;}
.empty{display:flex;flex-direction:column;align-items:center;padding:100rpx 0;color:#8c8c8c;}
.empty-icon{font-size:64rpx;margin-bottom:16rpx;}
.sub{font-size:24rpx;margin-top:8rpx;}`);
console.log('4/6 collect');

// ============================================================
// 5. order-detail (订单详情)
// ============================================================
write('order-detail', 'detail.json', '{"navigationBarTitleText":"订单详情"}');
write('order-detail', 'detail.ts',
`Page({
  data: { order: null as any },
  onLoad() {
    const order = wx.getStorageSync('currentOrder');
    this.setData({ order });
  },
});`);

write('order-detail', 'detail.wxml',
`<view class="page" wx:if="{{order}}">
  <view class="card">
    <view class="row"><text class="label">订单号</text><text class="value sn">{{order.orderSn}}</text></view>
    <view class="row"><text class="label">状态</text><text class="value">{{order.status}}</text></view>
    <view class="row"><text class="label">金额</text><text class="value price">¥{{order.totalPrice || order.totalAmount}}</text></view>
    <view class="row"><text class="label">入住</text><text class="value">{{order.checkIn}}</text></view>
    <view class="row"><text class="label">离店</text><text class="value">{{order.checkOut}}</text></view>
    <view class="row"><text class="label">晚数</text><text class="value">{{order.nights}}晚</text></view>
  </view>
</view>
<view wx:else class="empty"><text>订单不存在</text></view>`);

write('order-detail', 'detail.wxss',
`.page{padding:24rpx;}
.card{background:#fff;border-radius:16rpx;padding:24rpx;}
.row{display:flex;justify-content:space-between;padding:16rpx 0;border-bottom:1rpx solid #f5f5f5;}
.label{font-size:28rpx;color:#8c8c8c;}
.value{font-size:28rpx;color:#333;text-align:right;}
.sn{font-family:monospace;font-size:24rpx;}
.price{color:#E85D2F;font-weight:700;font-size:36rpx;}
.empty{display:flex;justify-content:center;padding:100rpx 0;color:#8c8c8c;}`);
console.log('5/6 order-detail');
console.log('6/6 index (already created)');
console.log('DONE - all pages created');
