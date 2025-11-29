/**
 * 订单API
 */
const request = require('../utils/request.js');
const config = require('./config.js');

/**
 * 创建订单
 */
const createOrder = (orderData) => {
  return request.post(config.API_ENDPOINTS.ORDERS, orderData).catch(error => {
    console.error('创建订单失败:', error);
    throw error;
  });
};

/**
 * 获取订单列表
 */
const getOrderList = (userId, status) => {
  // 统一使用用户ID，不再使用手机号
  let url = `${config.API_ENDPOINTS.ORDERS}?userId=${userId}`;
  // 只有当status不为null且不为undefined时才添加到URL中
  if (status !== undefined && status !== null) {
    url += `&status=${status}`;
  }
  return request.get(url).catch(error => {
    console.error('获取订单列表失败:', error);
    throw error;
  });
};

/**
 * 获取订单详情
 */
const getOrderDetail = (orderId) => {
  return request.get(`${config.API_ENDPOINTS.ORDERS}/${orderId}`).catch(error => {
    console.error('获取订单详情失败:', error);
    throw error;
  });
};

/**
 * 取消订单
 */
const cancelOrder = (orderId) => {
  return request.put(`${config.API_ENDPOINTS.ORDERS}/${orderId}/cancel`).catch(error => {
    console.error('取消订单失败:', error);
    throw error;
  });
};

/**
 * 确认收货
 */
const confirmOrder = (orderId) => {
  return request.put(`${config.API_ENDPOINTS.ORDERS}/${orderId}/confirm`).catch(error => {
    console.error('确认收货失败:', error);
    throw error;
  });
};

/**
 * 支付订单
 */
const payOrder = (orderId, paymentData) => {
  return request.post(`${config.API_ENDPOINTS.ORDERS}/${orderId}/pay`, paymentData).catch(error => {
    console.error('支付订单失败:', error);
    throw error;
  });
};

module.exports = {
  createOrder,
  getOrderList,
  getOrderDetail,
  cancelOrder,
  confirmOrder,
  payOrder
};