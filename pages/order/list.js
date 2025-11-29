// 引入API模块
const orderApi = require('../../src/api/order.js')

Page({
  data: {
    orderList: [],
    loading: false,
    currentStatus: null // 当前筛选的状态
  },

  onLoad: function(options) {
    console.log('订单列表页面加载，参数:', options);
    
    // 获取传递的状态参数
    let status = null;
    if (options && options.status) {
      // 确保状态参数是有效数字
      const parsedStatus = parseInt(options.status);
      if (!isNaN(parsedStatus)) {
        status = parsedStatus;
        this.setData({
          currentStatus: status
        });
      }
    }
    
    this.loadOrders(status);
  },

  onShow: function() {
    console.log('订单列表页面显示');
    // 页面显示时使用当前状态重新加载数据
    this.loadOrders(this.data.currentStatus);
  },

  // 加载订单数据
  loadOrders: function(status) {
    this.setData({ loading: true });
    
    const userInfo = wx.getStorageSync('userInfo');
    // 统一使用用户ID，不再使用手机号
    const userId = userInfo ? userInfo.id : null;
    
    if (!userId) {
      console.log('用户未登录，无法加载订单列表');
      this.setData({
        orderList: [],
        loading: false
      });
      return;
    }

    // 调用真实的订单API，传递状态参数
    orderApi.getOrderList(userId, status).then(data => {
      console.log('获取订单列表成功:', data);
      
      let orderList = [];
      
      // 处理不同的数据格式，特别是后端返回的PageResult对象
      if (Array.isArray(data)) {
        orderList = data;
      } else if (data && data.list && Array.isArray(data.list)) {
        orderList = data.list;
      } else if (data && data.content && Array.isArray(data.content)) {
        orderList = data.content;
      } else if (data && data.items && Array.isArray(data.items)) {
        orderList = data.items;
      } else if (data && data.data && Array.isArray(data.data)) {
        // 处理PageResult对象，数据在data字段中
        orderList = data.data;
      }
      
      // 格式化订单数据 + 补齐商品展示字段，避免出现null
      const formattedOrders = orderList.map(order => {
        const safeItems = (order.items || []).map(it => ({
          ...it,
          productName: it.productName || it.name || '未知商品',
          productImage: it.productImage || '/images/products/iphone15.jpg',
          specifications: it.specifications || ''
        }));
        return {
          ...order,
          items: safeItems,
          statusText: this.getStatusText(order.status),
          totalQuantity: this.calculateTotalQuantity(safeItems)
        };
      });
      
      this.setData({
        orderList: formattedOrders,
        loading: false
      });
    }).catch(error => {
      console.error('获取订单列表失败:', error);
      wx.showToast({
        title: '获取订单失败',
        icon: 'none'
      });
      this.setData({
        orderList: [],
        loading: false
      });
    });
  },

  // 获取状态文本
  getStatusText: function(status) {
    const statusMap = {
      1: '待付款',
      2: '待发货',
      3: '待收货',
      4: '已完成',
      5: '已取消'
    };
    return statusMap[status] || '未知状态';
  },

  // 计算订单商品总数
  calculateTotalQuantity: function(items) {
    if (!items || !Array.isArray(items)) return 0;
    return items.reduce((total, item) => total + (item.quantity || 0), 0);
  },

  // 查看订单详情
  viewOrderDetail: function(e) {
    const orderId = e.currentTarget.dataset.id
    wx.showToast({
      title: '订单详情页面开发中',
      icon: 'none'
    })
  },

  // 取消订单
  cancelOrder: function(e) {
    const orderId = e.currentTarget.dataset.id
    
    wx.showModal({
      title: '提示',
      content: '确定要取消订单吗？',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({
            title: '取消中...'
          });
          
          // 调用真实的取消订单API
          orderApi.cancelOrder(orderId).then(() => {
            console.log('取消订单成功');
            wx.hideLoading();
            // 重新加载订单列表
            this.loadOrders(this.data.currentStatus);
            wx.showToast({
              title: '取消成功',
              icon: 'success'
            });
          }).catch(error => {
            console.error('取消订单失败:', error);
            wx.hideLoading();
            wx.showToast({
              title: error.message || '取消失败',
              icon: 'none'
            });
          });
        }
      }
    })
  },

  // 返回首页
  backToHome: function() {
    wx.switchTab({
      url: '/pages/home/home'
    });
  },

  // 查看收货地址
  viewAddress: function(e) {
    const orderIndex = e.currentTarget.dataset.index;
    const order = this.data.orderList[orderIndex];
    
    if (order && order.shippingAddress) {
      wx.showModal({
        title: '收货地址',
        content: `${order.shippingName}\n${order.shippingPhone}\n${order.shippingAddress}`,
        showCancel: false,
        confirmText: '确定'
      });
    } else {
      wx.showToast({
        title: '暂无地址信息',
        icon: 'none'
      });
    }
  }
})