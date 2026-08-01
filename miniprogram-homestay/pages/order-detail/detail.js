Page({
  data: { order: null },
  onLoad: function() {
    var order = wx.getStorageSync('currentOrder');
    this.setData({ order: order });
  },
});