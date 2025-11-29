/**
 * 地址API
 */
const request = require('../utils/request.js');
const config = require('./config.js');
const { AUTH_BASE_URL } = require('./config.js');

/**
 * 获取用户地址列表
 */
const getAddressList = (userId) => {
  // 统一使用用户ID
  const url = `${AUTH_BASE_URL}/addresses?userId=${userId}`;
  return request.get(url).catch(error => {
    console.error('获取地址列表失败:', error);
    throw error;
  });
};

/**
 * 添加新地址
 */
const addAddress = (addressData) => {
  return request.post(`${AUTH_BASE_URL}/address`, addressData).catch(error => {
    console.error('添加地址失败:', error);
    throw error;
  });
};

/**
 * 更新地址
 */
const updateAddress = (id, addressData) => {
  // 后端已提供更新地址接口
  return request.put(`${AUTH_BASE_URL}/address/${id}`, addressData).catch(error => {
    console.error('更新地址失败:', error);
    throw error;
  });
};

/**
 * 删除地址
 */
const deleteAddress = (userId, addressId) => {
  // 统一使用用户ID，不再使用手机号
  return request.delete(`${AUTH_BASE_URL}/address?userId=${userId}&addressId=${addressId}`).catch(error => {
    console.error('删除地址失败:', error);
    throw error;
  });
};

/**
 * 设置默认地址
 */
const setDefaultAddress = (userId, addressId) => {
  // 统一使用用户ID，不再使用手机号
  return request.put(`${AUTH_BASE_URL}/address/default?userId=${userId}&addressId=${addressId}`).catch(error => {
    console.error('设置默认地址失败:', error);
    throw error;
  });
};

module.exports = {
  getAddressList,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress
};