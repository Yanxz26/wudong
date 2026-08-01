/**
 * 小程序全局接口声明
 */
interface IAppOption {
  globalData: {
    userInfo: WechatMiniprogram.UserInfo | null;
    token: string;
    isLogin: boolean;
    baseURL: string;
    systemInfo?: WechatMiniprogram.SystemInfo;
  };
  checkLogin(): boolean;
  request(url: string, options?: { method?: WechatMiniprogram.RequestOption['method']; data?: any }): Promise<any>;
}

/**
 * 乌东文旅住模块小程序 - 应用入口
 */
App<IAppOption>({
  globalData: {
    userInfo: null,
    token: '',
    isLogin: false,
    baseURL: 'http://127.0.0.1:3000/api/lodging',
  },

  onLaunch() {
    const token: string = wx.getStorageSync('token') || '';
    if (token) {
      this.globalData.token = token;
      this.globalData.isLogin = true;
    }
    const systemInfo = wx.getSystemInfoSync();
    this.globalData.systemInfo = systemInfo;
    console.log('[乌东文旅] 启动成功', systemInfo.platform);
  },

  checkLogin(): boolean {
    if (!this.globalData.isLogin) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return false;
    }
    return true;
  },

  request(url: string, options?: { method?: WechatMiniprogram.RequestOption['method']; data?: any }): Promise<any> {
    return new Promise((resolve, reject) => {
      wx.request({
        url: this.globalData.baseURL + url,
        method: ((options && options.method) || 'GET') as WechatMiniprogram.RequestOption['method'],
        data: (options && options.data) || {},
        header: { 'Content-Type': 'application/json' },
        success: (res: any) => {
          if (res.statusCode === 200 && res.data && res.data.code === 200) {
            resolve(res.data.data);
          } else if (res.data && res.data.code === 404) {
            resolve(null);
          } else {
            reject(res.data);
          }
        },
        fail: reject,
      });
    });
  },
});
