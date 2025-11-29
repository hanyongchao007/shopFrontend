/**
 * 网络请求工具
 */
const config = require('../api/config.js');

/**
 * 封装微信小程序请求
 */
const request = (options) => {
  return new Promise((resolve, reject) => {
    // 获取token
    const token = wx.getStorageSync('token');
    
    // 设置请求头
    const header = {
      ...config.REQUEST_CONFIG.header,
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
    
    wx.request({
      url: options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: header,
      timeout: config.REQUEST_TIMEOUT,
      success: (res) => {
        console.log('请求成功响应:', res);
        if (res.statusCode === 200) {
          if (res.data && res.data.success === false) {
            reject(new Error(res.data.message || '请求失败'));
          } else {
            resolve(res.data);
          }
        } else if (res.statusCode === 401) {
          // Token过期或无效
          wx.removeStorageSync('token');
          wx.showToast({
            title: '登录已过期，请重新登录',
            icon: 'none'
          });
          wx.reLaunch({
            url: '/pages/login/index'
          });
          reject(new Error('登录已过期'));
        } else {
          reject(new Error(`请求失败，状态码：${res.statusCode}`));
        }
      },
      fail: (error) => {
        console.error('请求失败:', error);
        reject(new Error('网络请求失败，请检查网络连接'));
      }
    });
  });
};

/**
 * GET请求
 */
const get = (url, data = {}) => {
  return request({
    url,
    method: 'GET',
    data
  });
};

/**
 * POST请求
 */
const post = (url, data = {}) => {
  return request({
    url,
    method: 'POST',
    data
  });
};

/**
 * PUT请求
 */
const put = (url, data = {}) => {
  return request({
    url,
    method: 'PUT',
    data
  });
};

/**
 * DELETE请求
 */
const del = (url, data = {}) => {
  return request({
    url,
    method: 'DELETE',
    data
  });
};

/**
 * 检查网络状态
 */
const checkNetwork = () => {
  return new Promise((resolve, reject) => {
    wx.getNetworkType({
      success: (res) => {
        if (res.networkType === 'none') {
          reject(new Error('网络连接不可用'));
        } else {
          resolve(true);
        }
      },
      fail: () => {
        reject(new Error('网络状态检查失败'));
      }
    });
  });
};

module.exports = {
  request,
  get,
  post,
  put,
  delete: del,
  checkNetwork
};