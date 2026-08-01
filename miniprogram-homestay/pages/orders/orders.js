Page({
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
});