/**
 * 购物车API
 */
const request = require('../utils/request.js');
const config = require('./config.js');

/**
 * 添加商品到购物车
 */
const addToCart = (userId, productId, quantity, spec) => {
  // 将规格信息转换为JSON格式
  const specifications = JSON.stringify({
    spec: spec,
    timestamp: new Date().getTime()
  });
  
  return request.post(config.API_ENDPOINTS.CART_ADD, {
    userId: parseInt(userId),  // 确保是数字类型
    productId: parseInt(productId),  // 确保是数字类型
    quantity: parseInt(quantity),  // 确保是数字类型
    specifications: specifications  // 使用JSON格式的规格信息
  }).catch(error => {
    console.error('添加到购物车失败:', error);
    throw error;
  });
};

/**
 * 获取购物车列表
 */
const getCartItems = (userId) => {
  // 后端API期望userId作为请求参数，不是请求体
  const url = `${config.API_ENDPOINTS.CART}?userId=${parseInt(userId)}`;
  return request.get(url).catch(error => {
    console.error('获取购物车列表失败:', error);
    throw error;
  });
};

/**
 * 更新购物车商品数量
 */
const updateCartItem = (cartItemId, quantity) => {
  // 后端API期望quantity作为请求参数，不是请求体
  const url = `${config.API_ENDPOINTS.CART_ITEM(cartItemId)}?quantity=${parseInt(quantity)}`;
  return request.put(url).catch(error => {
    console.error('更新购物车商品失败:', error);
    throw error;
  });
};

/**
 * 删除购物车商品
 */
const removeCartItem = (cartItemId) => {
  return request.delete(config.API_ENDPOINTS.CART_ITEM(cartItemId)).catch(error => {
    console.error('删除购物车商品失败:', error);
    throw error;
  });
};

/**
 * 清空购物车
 */
const clearCart = (userId) => {
  // 后端API期望userId作为请求参数，不是请求体
  const url = `${config.API_ENDPOINTS.CART_CLEAR}?userId=${parseInt(userId)}`;
  return request.delete(url).catch(error => {
    console.error('清空购物车失败:', error);
    throw error;
  });
};

module.exports = {
  addToCart,
  getCartItems,
  updateCartItem,
  removeCartItem,
  clearCart
};