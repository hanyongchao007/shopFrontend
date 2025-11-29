const app = getApp()
const userApi = require('../../src/api/user.js')

Page({
  data: {
    userInfo: null,
    orderStats: {
      all: 0,
      pending: 0,
      paid: 0,
      shipped: 0,
      completed: 0
    }
  },

  onLoad: function() {
    this.loadUserInfo()
    this.loadOrderStats()
  },

  onShow: function() {
    // 每次页面显示时检查用户信息
    const cached = wx.getStorageSync('userInfo') || app.globalData.userInfo
    if (cached) {
      this.setData({ userInfo: cached })
      // 后端拉取最新信息并回写
      this.refreshUserFromServer(cached.id)
      this.loadOrderStats()
    } else {
      this.setData({ userInfo: null })
    }
  },

  // 从后端刷新用户信息
  async refreshUserFromServer(userId) {
    if (!userId) return
    try {
      const fresh = await userApi.getUserInfo(userId)
      if (fresh) {
        const merged = { ...wx.getStorageSync('userInfo'), ...fresh }
        wx.setStorageSync('userInfo', merged)
        this.setData({ userInfo: merged })
      }
    } catch (e) {
      console.warn('刷新用户信息失败:', e)
    }
  },

  // 加载用户信息
  loadUserInfo: function() {
    const cached = wx.getStorageSync('userInfo') || app.globalData.userInfo
    if (cached) {
      this.setData({ userInfo: cached })
    }
  },

  // 加载订单统计
  loadOrderStats: function() {
    const userInfo = wx.getStorageSync('userInfo') || app.globalData.userInfo
    const userId = userInfo ? userInfo.id : null
    if (!userId) return

    // 使用现有的订单列表API来获取订单统计信息
    const orderApi = require('../../src/api/order.js');
    
    // 获取不同状态的订单数量
    const statusPromises = [
      orderApi.getOrderList(userId), // 全部订单
      orderApi.getOrderList(userId, 1), // 待付款
      orderApi.getOrderList(userId, 2), // 待发货
      orderApi.getOrderList(userId, 3), // 待收货
      orderApi.getOrderList(userId, 4)  // 已完成
    ];

    Promise.all(statusPromises)
      .then(results => {
        const count = (res) => {
          if (!res) return 0;
          if (Array.isArray(res)) return res.length;
          // 兼容 PageResult 和其他常见格式
          if (Array.isArray(res.data)) return res.data.length;
          if (Array.isArray(res.content)) return res.content.length;
          if (Array.isArray(res.list)) return res.list.length;
          if (Array.isArray(res.items)) return res.items.length;
          return 0;
        };

        this.setData({
          'orderStats': {
            all: count(results[0]),
            pending: count(results[1]),
            paid: count(results[2]),
            shipped: count(results[3]),
            completed: count(results[4])
          }
        });
      })
      .catch(error => {
        console.error('获取订单统计失败:', error);
        // 出错时设置默认值
        this.setData({
          'orderStats': {
            all: 0,
            pending: 0,
            paid: 0,
            shipped: 0,
            completed: 0
          }
        });
      });
  },

  /**
   * 返回上一页
   */
  navigateBack: function () {
    // 检查是否可以返回
    const pages = getCurrentPages();
    if (pages.length > 1) {
      // 如果有上一页，则返回上一页
      wx.navigateBack({
        delta: 1
      });
    } else {
      // 如果没有上一页（如从tabBar页面直接进入），则跳转到首页
      wx.switchTab({
        url: '/pages/home/home'
      });
    }
  },

  // 跳转到订单列表
  goToOrders: function(e) {
    const status = e.currentTarget.dataset.status
    wx.navigateTo({
      url: status !== undefined ? `/pages/order/list?status=${status}` : '/pages/order/list',
      fail: function() {
        console.log('页面跳转失败');
      }
    })
  },

  // 跳转到地址管理
  goToAddresses: function() {
    if (!this.data.userInfo) {
      this.goToLogin();
      return;
    }
    
    wx.navigateTo({
      url: '/pages/address/list',
      fail: function() {
        console.log('页面跳转失败');
      }
    })
  },

  // 跳转到编辑资料
  goToEditProfile: function() {
    if (!this.data.userInfo) {
      this.goToLogin();
      return;
    }
    
    wx.navigateTo({
      url: '/pages/user/edit',
      fail: function() {
        console.log('页面跳转失败');
      }
    })
  },

  /**
   * 跳转到我的钱包页面
   */
  goToWallet: function () {
    if (!this.data.userInfo) {
      this.goToLogin();
      return;
    }
    
    wx.navigateTo({
      url: '/pages/wallet/index',
      fail: function() {
        console.log('页面跳转失败');
      }
    });
  },

  /**
   * 跳转到我的装饰页面
   */
  goToDecoration: function () {
    if (!this.data.userInfo) {
      this.goToLogin();
      return;
    }
    
    wx.navigateTo({
      url: '/pages/decoration/index',
      fail: function() {
        console.log('页面跳转失败');
      }
    });
  },

  /**
   * 跳转到客服中心页面
   */
  goToCustomerService: function () {
    wx.navigateTo({
      url: '/pages/customer/service',
      fail: function() {
        console.log('页面跳转失败');
      }
    });
  },

  // 跳转到设置
  goToSettings: function() {
    wx.navigateTo({
      url: '/pages/settings/index',
      fail: function() {
        console.log('页面跳转失败');
      }
    });
  },

  // 跳转到登录页
  goToLogin: function() {
    wx.navigateTo({
      url: '/pages/login/index',
      fail: function() {
        console.log('页面跳转失败');
      }
    });
  },

  // 我的收藏
  goToFavorites: function () {
    if (!this.data.userInfo) {
      this.goToLogin();
      return;
    }
    wx.navigateTo({ url: '/pages/favorites/index' });
  },

  // 退出登录
  logout: function() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          // 清除用户信息与token
          app.globalData.userInfo = null
          wx.removeStorageSync('userInfo')
          wx.removeStorageSync('token')
          // 跳转到登录页
          wx.reLaunch({ url: '/pages/login/index' })
        }
      }
    })
  }
})