// 用户相关API
const request = require('../utils/request.js');
const { AUTH_BASE_URL } = require('./config.js');

// 获取用户信息（通过用户ID）
const getUserInfo = (userId) => {
  const url = `${AUTH_BASE_URL}/user-info?userId=${userId}`;
  return request.get(url).catch(error => {
    console.error('获取用户信息失败:', error);
    throw error;
  });
};

// 更新用户信息
const updateUserInfo = (userDTO) => {
  const url = `${AUTH_BASE_URL}/user-info`;
  return request.put(url, userDTO).catch(error => {
    console.error('更新用户信息失败:', error);
    throw error;
  });
};

module.exports = {
  getUserInfo,
  updateUserInfo
};

