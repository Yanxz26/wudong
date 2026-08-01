App({
  globalData: { userInfo: null, token: "", isLogin: false, baseURL: "http://127.0.0.1:3000/api/lodging" },
  onLaunch: function() {
    var token = wx.getStorageSync("token") || "";
    if (token) { this.globalData.token = token; this.globalData.isLogin = true; }
    var info = wx.getSystemInfoSync();
    this.globalData.systemInfo = info;
    console.log("乌东文旅小程序启动", info.platform);
  },
  checkLogin: function() {
    if (!this.globalData.isLogin) { wx.showToast({ title: "请先登录", icon: "none" }); return false; }
    return true;
  },
});
