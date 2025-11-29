// pages/order/detail.js
const orderApi = require('../../src/api/order.js')
const payApi = require('../../src/api/pay.js')
const wechatPayUtil = require('../../src/utils/wechatPay.js')

Page({
  data: {
    order: null,
    loading: true
  },

  onLoad: function(options) {
    const orderNo = options.orderNo;
    if (orderNo) {
      this.loadOrderDetail(orderNo);
    }
  },

  // 加载订单详情
  loadOrderDetail: function(orderNo) {
    this.setData({ loading: true });
    
    orderApi.getOrderDetail(orderNo).then(order => {
      const safeItems = (order && order.items ? order.items : []).map(it => ({
        ...it,
        productName: it.productName || it.name || '未知商品',
        productImage: it.productImage || '/images/products/iphone15.jpg',
        specifications: it.specifications || ''
      }));
      this.setData({
        order: { ...(order || {}), items: safeItems },
        loading: false
      });
    }).catch(error => {
      console.error('获取订单详情失败:', error);
      wx.showToast({
        title: '获取订单详情失败',
        icon: 'none'
      });
      this.setData({
        loading: false
      });
    });
  },

  // 支付订单
  payOrder: function() {
    const order = this.data.order;
    if (!order) return;
    
    wx.showLoading({
      title: '正在发起支付...'
    });
    
    // 获取用户信息
    const userInfo = wx.getStorageSync('userInfo');
    if (!userInfo) {
      wx.hideLoading();
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      });
      return;
    }
    
    // 构造支付数据
    const payData = {
      orderNo: order.orderNo,
      amount: order.totalAmount,
      description: '商品购买',
      openid: userInfo.openid || 'test_openid' // 实际开发中需要获取用户openid
    };
    
    // 调用支付API
    payApi.wechatPay(payData).then(res => {
      wx.hideLoading();
      console.log('发起支付成功:', res);
      
      // 调用微信支付
      wechatPayUtil.requestPayment(res.data).then(() => {
        // 支付成功
        wx.showToast({
          title: '支付成功',
          icon: 'success'
        });
        
        // 重新加载订单详情
        setTimeout(() => {
          this.loadOrderDetail(order.orderNo);
        }, 1000);
      }).catch(err => {
        // 支付失败
        console.error('支付失败:', err);
        wx.showToast({
          title: '支付失败',
          icon: 'none'
        });
      });
    }).catch(error => {
      wx.hideLoading();
      console.error('发起支付失败:', error);
      wx.showToast({
        title: error.message || '发起支付失败',
        icon: 'none'
      });
    });
  },

  // 返回订单列表
  backToList: function() {
    wx.navigateBack();
  }
})