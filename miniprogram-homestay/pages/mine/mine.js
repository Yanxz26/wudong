Page({
  data: {
    userInfo: null,
    orderCount: 0,
    collectCount: 0,
    isLogin: false,
  },

  onShow: function() {
    var orders = wx.getStorageSync('orders') || [];
    var favorites = wx.getStorageSync('favorites') || [];
    this.setData({
      orderCount: orders.length,
      collectCount: favorites.length,
      isLogin: true,
      userInfo: { nickName: '游客用户', avatarUrl: '' },
    });
  },

  onTapOrders: function() { wx.switchTab({ url: '/pages/orders/orders' }); },
  onTapCollect: function() { wx.switchTab({ url: '/pages/collect/collect' }); },
  onTapAbout: function() { wx.showModal({ title: '乌东文旅', content: '贵州苗寨民宿预订平台 - 住宿模块 v1.0', showCancel: false }); },
  onTapContact: function() { wx.showModal({ title: '联系我们', content: '客服电话: 400-000-0000', showCancel: false }); },
  onTapLogin: function() { wx.showToast({ title: '已登录', icon: 'success' }); },
});