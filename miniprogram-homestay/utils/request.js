var BASE_URL = 'http://127.0.0.1:3000/api/lodging';

function request(method, url, data) {
  return new Promise(function(resolve, reject) {
    wx.request({
      url: BASE_URL + url,
      method: method,
      data: data || {},
      header: { 'Content-Type': 'application/json' },
      success: function(res) {
        if (res.statusCode === 200 && res.data && res.data.code === 200) {
          resolve(res.data.data);
        } else {
          reject(res.data || { message: '请求失败' });
        }
      },
      fail: function(err) {
        wx.showToast({ title: '网络异常', icon: 'none', duration: 1500 });
        reject(err);
      }
    });
  });
}

function get(url, params) {
  var qs = '';
  if (params) {
    var parts = [];
    for (var k in params) {
      if (params[k] !== undefined && params[k] !== null && params[k] !== '') {
        parts.push(k + '=' + encodeURIComponent(String(params[k])));
      }
    }
    if (parts.length > 0) qs = '?' + parts.join('&');
  }
  return request('GET', url + qs);
}

function post(url, data) { return request('POST', url, data); }
function del(url, data) { return request('DELETE', url, data); }

module.exports = { get: get, post: post, del: del };
