var api = require('../../utils/api');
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
});