const fs = require('fs');
const dir = 'F:/wudong-group3/miniprogram-homestay/pages';

// ===== index.js =====
fs.writeFileSync(dir + '/index/index.js',
`var api = require('../../utils/api');
var homestayApi = api.homestayApi;

Page({
  data: { list: [], cities: [], filterTree: {}, city: '', district: '', village: '', keyword: '', sort: 'default', page: 1, total: 0, loading: false, hasMore: true },

  onLoad: function() { this.loadFilterOptions(); this.loadList(); },

  onPullDownRefresh: function() {
    var that = this;
    this.setData({ page: 1, list: [], hasMore: true });
    this.loadList().finally(function() { wx.stopPullDownRefresh(); });
  },

  onReachBottom: function() {
    if (this.data.hasMore && !this.data.loading) { this.setData({ page: this.data.page + 1 }); this.loadList(true); }
  },

  loadFilterOptions: function() {
    var that = this;
    homestayApi.filterOptions().then(function(tree) {
      that.setData({ filterTree: tree, cities: Object.keys(tree) });
    }).catch(function() {});
  },

  loadList: function(append) {
    var that = this;
    this.setData({ loading: true });
    homestayApi.list({
      page: this.data.page, pageSize: 10,
      keyword: this.data.keyword || undefined,
      city: this.data.city || undefined,
      district: this.data.district || undefined,
      village: this.data.village || undefined,
      sort: this.data.sort !== 'default' ? this.data.sort : undefined,
    }).then(function(result) {
      var list = append ? that.data.list.concat(result.list) : result.list;
      that.setData({ list: list, total: result.total, hasMore: list.length < result.total });
    }).catch(function() {
      wx.showToast({ title: '加载失败', icon: 'none' });
    }).then(function() { that.setData({ loading: false }); });
  },

  onSearchInput: function(e) { this.setData({ keyword: e.detail.value }); },
  onSearch: function() { this.setData({ page: 1, list: [], hasMore: true }); this.loadList(); },

  onCityTap: function(e) {
    this.setData({ city: e.currentTarget.dataset.value, district: '', village: '', page: 1, list: [], hasMore: true });
    this.loadList();
  },

  onSortTap: function(e) {
    this.setData({ sort: e.currentTarget.dataset.value, page: 1, list: [], hasMore: true });
    this.loadList();
  },

  goDetail: function(e) {
    wx.navigateTo({ url: '/pages/detail/detail?id=' + e.currentTarget.dataset.id });
  },
});`);

// ===== detail.js =====
fs.writeFileSync(dir + '/detail/detail.js',
`var api = require('../../utils/api');
var homestayApi = api.homestayApi;
var collectApi = api.collectApi;

Page({
  data: { detail: null, reviews: [], tab: 0, collected: false, loading: true },

  onLoad: function(options) {
    var id = Number(options.id); if (!id) return;
    this.load(id); this.checkCollect(id);
  },

  load: function(id) {
    var that = this;
    Promise.all([homestayApi.detail(id), homestayApi.reviews(id, 1)]).then(function(r) {
      that.setData({ detail: r[0], reviews: (r[1] && r[1].list) || [], loading: false });
    }).catch(function() { that.setData({ loading: false }); });
  },

  checkCollect: function(id) {
    var favs = wx.getStorageSync('favorites') || [];
    this.setData({ collected: favs.indexOf(id) !== -1 });
  },

  onTab: function(e) { this.setData({ tab: Number(e.currentTarget.dataset.tab) }); },

  onCollect: function() {
    var detail = this.data.detail, collected = this.data.collected;
    var favs = wx.getStorageSync('favorites') || [];
    if (collected) {
      favs = favs.filter(function(fid) { return fid !== detail.id; });
      collectApi.remove(1, detail.id).catch(function() {});
      wx.showToast({ title: '已取消', icon: 'none' });
    } else {
      favs.push(detail.id);
      collectApi.add(1, detail.id).catch(function() {});
      wx.showToast({ title: '已收藏', icon: 'success' });
    }
    wx.setStorageSync('favorites', favs);
    this.setData({ collected: !collected });
  },

  onBook: function() { wx.navigateTo({ url: '/pages/book/book?id=' + this.data.detail.id }); },
  onBookRoom: function(e) {
    wx.navigateTo({ url: '/pages/book/book?id=' + this.data.detail.id + '&roomType=' + e.currentTarget.dataset.rid });
  },
  onPreview: function() {
    var urls = (this.data.detail.images || []).map(function(img) { return img.url; });
    wx.previewImage({ current: urls[0], urls: urls });
  },
});`);

// ===== book.js =====
fs.writeFileSync(dir + '/book/book.js',
`var api = require('../../utils/api');
var bookApi = api.bookApi;

Page({
  data: { id: 0, roomTypeId: 0, checkIn: '', checkOut: '', guestCount: 2, guestName: '', guestPhone: '', preview: null, step: 0, result: null },

  onLoad: function(options) {
    this.setData({ id: Number(options.id) || 0, roomTypeId: Number(options.roomType) || 0 });
  },

  onCheckInChange: function(e) { this.setData({ checkIn: e.detail.value }); },
  onCheckOutChange: function(e) { this.setData({ checkOut: e.detail.value }); },
  onNameInput: function(e) { this.setData({ guestName: e.detail.value }); },
  onPhoneInput: function(e) { this.setData({ guestPhone: e.detail.value }); },

  onPreview: function() {
    var that = this;
    if (!this.data.checkIn || !this.data.checkOut) { wx.showToast({ title: '请选择日期', icon: 'none' }); return; }
    bookApi.preview({ roomTypeId: this.data.roomTypeId || 1, checkIn: this.data.checkIn, checkOut: this.data.checkOut, guestCount: this.data.guestCount }).then(function(preview) {
      that.setData({ preview: preview, step: preview.available ? 1 : 0 });
      if (!preview.available) wx.showToast({ title: '库存不足', icon: 'none' });
    }).catch(function() { wx.showToast({ title: '计算失败', icon: 'none' }); });
  },

  onSubmit: function() {
    var that = this;
    if (!this.data.guestName || !this.data.guestPhone) { wx.showToast({ title: '请填写信息', icon: 'none' }); return; }
    bookApi.submit({ userId: 1, roomTypeId: this.data.roomTypeId || 1, homestayId: this.data.id, checkIn: this.data.checkIn, checkOut: this.data.checkOut, guestCount: this.data.guestCount, guestInfo: { name: this.data.guestName, phone: this.data.guestPhone } }).then(function(result) {
      var orders = wx.getStorageSync('orders') || [];
      orders.unshift({ orderSn: result.orderSn, totalPrice: result.totalPrice, totalAmount: result.totalPrice, status: result.status || 'pending', checkIn: that.data.checkIn, checkOut: that.data.checkOut, nights: result.nights, createdAt: new Date().toISOString() });
      wx.setStorageSync('orders', orders);
      that.setData({ result: result, step: 2 });
    }).catch(function() { wx.showToast({ title: '预订失败', icon: 'none' }); });
  },

  onGoOrders: function() { wx.switchTab({ url: '/pages/orders/orders' }); },
  onGoHome: function() { wx.switchTab({ url: '/pages/index/index' }); },
});`);

// ===== orders.js =====
fs.writeFileSync(dir + '/orders/orders.js',
`Page({
  data: { orders: [], tab: 'all' },

  onShow: function() {
    var orders = wx.getStorageSync('orders') || [];
    this.setData({ orders: orders.slice().reverse() });
  },

  onTab: function(e) { this.setData({ tab: e.currentTarget.dataset.key }); },

  onDetail: function(e) {
    var order = this.data.orders[e.currentTarget.dataset.index];
    wx.setStorageSync('currentOrder', order);
    wx.navigateTo({ url: '/pages/order-detail/detail' });
  },
});`);

// ===== order-detail.js =====
fs.writeFileSync(dir + '/order-detail/detail.js',
`Page({
  data: { order: null },
  onLoad: function() {
    var order = wx.getStorageSync('currentOrder');
    this.setData({ order: order });
  },
});`);

// ===== collect.js =====
fs.writeFileSync(dir + '/collect/collect.js',
`var api = require('../../utils/api');
var homestayApi = api.homestayApi;
var collectApi = api.collectApi;

Page({
  data: { list: [], loading: false },

  onShow: function() { this.load(); },

  load: function() {
    var that = this;
    this.setData({ loading: true });
    collectApi.list(1, 1).then(function(result) {
      var list = (result.list || []).map(function(item) { return item.homestay || item; });
      that.setData({ list: list, loading: false });
    }).catch(function() {
      var favs = wx.getStorageSync('favorites') || [];
      if (favs.length === 0) { that.setData({ list: [], loading: false }); return; }
      homestayApi.list({ page: 1, pageSize: 100 }).then(function(all) {
        var filtered = all.list.filter(function(h) { return favs.indexOf(h.id) !== -1; });
        that.setData({ list: filtered });
      }).catch(function() { that.setData({ list: [] }); }).then(function() { that.setData({ loading: false }); });
    });
  },

  onCard: function(e) { wx.navigateTo({ url: '/pages/detail/detail?id=' + e.currentTarget.dataset.id }); },

  onRemove: function(e) {
    var id = e.currentTarget.dataset.id;
    var favs = wx.getStorageSync('favorites') || [];
    favs = favs.filter(function(fid) { return fid !== id; });
    wx.setStorageSync('favorites', favs);
    collectApi.remove(1, id).catch(function() {});
    this.setData({ list: this.data.list.filter(function(h) { return h.id !== id; }) });
    wx.showToast({ title: '已取消', icon: 'none' });
  },
});`);

// 删除 TS 文件避免冲突
['index','detail','book','orders','order-detail','collect'].forEach(function(name) {
  var p = dir + '/' + (name === 'order-detail' ? 'order-detail' : name) + '/' + (name === 'order-detail' ? 'detail' : name) + '.ts';
  try { fs.unlinkSync(p); } catch(e) {}
});
try { fs.unlinkSync('F:/wudong-group3/miniprogram-homestay/utils/api.ts'); } catch(e) {}
try { fs.unlinkSync('F:/wudong-group3/miniprogram-homestay/utils/request.ts'); } catch(e) {}

console.log('All 6 pages generated (CommonJS)');
