// app.js
App({
  onLaunch: function() {
    // 应用启动时的初始化逻辑
    console.log('小程序启动');
    
    // 检查登录状态，并加载用户信息
    this.loadUserInfo();
  },
  
  // 加载用户信息
  loadUserInfo() {
    const token = wx.getStorageSync('token');
    const userInfo = wx.getStorageSync('userInfo');
    
    if (token && userInfo) {
      // 如果已登录，加载用户信息到全局数据
      this.globalData.userInfo = userInfo;
    } else if (!token) {
      // 如果未登录，跳转到登录页面
      wx.reLaunch({
        url: '/pages/login/index'
      });
    }
  },
  
  globalData: {
    // 全局数据
    userInfo: null,
    baseUrl: 'http://localhost:8080'
  }
})