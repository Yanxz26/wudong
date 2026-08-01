var api = require('../../utils/api');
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
});