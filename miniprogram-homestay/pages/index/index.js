var api = require('../../utils/api');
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
});