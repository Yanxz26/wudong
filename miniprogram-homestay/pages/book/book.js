var api = require('../../utils/api');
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
});