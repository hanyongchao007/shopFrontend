/**
 * 微信支付工具类
 */

/**
 * 调用微信支付
 * @param {Object} payParams 支付参数
 * @returns {Promise} 支付结果
 */
const requestPayment = (payParams) => {
  return new Promise((resolve, reject) => {
    wx.requestPayment({
      timeStamp: payParams.timeStamp,
      nonceStr: payParams.nonceStr,
      package: payParams.package,
      signType: payParams.signType,
      paySign: payParams.paySign,
      success: (res) => {
        console.log('支付成功', res);
        resolve(res);
      },
      fail: (err) => {
        console.error('支付失败', err);
        reject(err);
      }
    });
  });
};

module.exports = {
  requestPayment
};