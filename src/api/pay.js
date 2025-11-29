/**
 * 支付API
 */
const request = require('../utils/request.js');
const config = require('./config.js');

/**
 * 发起微信支付
 */
const wechatPay = (payData) => {
  return request.post(`${config.API_ENDPOINTS.PAY}/wechat`, payData).catch(error => {
    console.error('发起支付失败:', error);
    throw error;
  });
};

module.exports = {
  wechatPay
};