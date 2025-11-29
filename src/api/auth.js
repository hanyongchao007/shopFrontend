// 认证相关的API接口

// API基础URL - 连接到真实的Spring Boot后端
const API_BASE_URL = 'http://localhost:8080';

// 发送验证码
export const sendCode = async (phoneNumber) => {
  try {
    const url = `${API_BASE_URL}/api/auth/sendCode`;
    return new Promise((resolve, reject) => {
      wx.request({
        url,
        method: 'POST',
        header: { 'Content-Type': 'application/json' },
        data: { phoneNumber },
        success: (res) => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(res.data);
          } else {
            reject(new Error(res.data?.message || '发送验证码失败'));
          }
        },
        fail: (err) => {
          console.error('网络请求失败:', err);
          reject(new Error('网络连接失败，请检查服务器是否启动'));
        }
      });
    });
  } catch (error) {
    console.error('发送验证码API错误:', error);
    throw error;
  }
}

// 验证登录
export const verifyCode = async (phoneNumber, code) => {
  try {
    const url = `${API_BASE_URL}/api/auth/verify`;
    return new Promise((resolve, reject) => {
      wx.request({
        url,
        method: 'POST',
        header: { 'Content-Type': 'application/json' },
        data: { phoneNumber, code },
        success: (res) => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(res.data);
          } else {
            let errorMessage = '验证失败';
            if (res.statusCode === 400) errorMessage = res.data?.message || '验证码错误或已过期';
            else if (res.statusCode === 401) errorMessage = '未授权访问';
            else if (res.statusCode === 500) errorMessage = '服务器内部错误';
            reject(new Error(errorMessage));
          }
        },
        fail: (err) => {
          console.error('网络请求失败:', err);
          reject(new Error('网络连接失败，无法验证登录'));
        }
      });
    });
  } catch (error) {
    console.error('验证登录API错误:', error);
    throw error;
  }
}

// 检查登录状态
export const checkLoginStatus = () => {
  return wx.getStorageSync('token') || false
}

// 登出
export const logout = () => {
  wx.removeStorageSync('token')
  wx.removeStorageSync('userInfo')
}

// 获取认证头信息
export const getAuthHeaders = () => {
  const token = wx.getStorageSync('token')
  return token ? { 'Authorization': `Bearer ${token}` } : {}
}

// 扫码登录：将扫描得到的字符串传给后端解析
export const qrLogin = async (qrContent) => {
  const url = `${API_BASE_URL}/api/auth/qrLogin`;
  return new Promise((resolve, reject) => {
    wx.request({
      url,
      method: 'POST',
      header: { 'Content-Type': 'application/json' },
      data: { qrContent },
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data);
        } else {
          reject(new Error(res.data?.message || '扫码登录失败'));
        }
      },
      fail: (err) => {
        console.error('网络请求失败:', err);
        reject(new Error('网络连接失败，无法扫码登录'));
      }
    });
  });
}

// CommonJS 兼容导出，便于 require 使用
module.exports = {
  sendCode,
  verifyCode,
  checkLoginStatus,
  logout,
  getAuthHeaders,
  qrLogin
}
