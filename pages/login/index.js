// pages/login/index.js
const { sendCode, verifyCode, qrLogin } = require('../../src/api/auth.js')

Page({
  data: {
    phone: '',
    verificationCode: '',
    loading: false,
    scanLoading: false,
    phoneError: '',
    codeError: '',
    loginError: '',
    countdown: 0
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    console.log('登录页面加载，参数:', options)
    
    // 检查是否已登录
    this.checkLoginStatus()
  },

  /**
   * 检查登录状态
   */

  // 本地快速模拟二维码登录（无需相机）。
  mockQrLogin() {
    const content = 'login:phone:13800138000';
    wx.showLoading({ title: '正在登录...' });
    qrLogin(content)
      .then((result) => {
        if (!result || !result.userInfo) {
          throw new Error('登录失败：未返回用户信息');
        }
        const token = result.token || 'default_token_' + Date.now();
        wx.setStorageSync('token', token);
        wx.setStorageSync('userInfo', {
          id: result.userInfo.id,
          phone: result.phoneNumber || result.userInfo.phone || '',
          loginTime: new Date().toISOString(),
          ...result.userInfo
        });
        wx.hideLoading();
        wx.reLaunch({ url: '/pages/category/category' });
        wx.showToast({ title: '登录成功', icon: 'success' });
      })
      .catch((error) => {
        console.error('模拟扫码登录失败:', error);
        wx.hideLoading();
        this.setData({ loginError: error.message || '扫码登录失败' });
        wx.showToast({ title: error.message || '扫码登录失败', icon: 'none' });
      });
  },

  checkLoginStatus() {
    const token = wx.getStorageSync('token')
    if (token) {
      // 如果已登录，直接跳转到分类页面
      wx.reLaunch({
        url: '/pages/category/category'
      })
    }
  },

  /**
   * 处理手机号输入
   */
  onPhoneInput(e) {
    const value = e.detail.value.replace(/\s/g, '')
    this.setData({
      phone: value,
      phoneError: ''
    })
  },

  /**
   * 处理验证码输入
   */
  onCodeInput(e) {
    this.setData({
      verificationCode: e.detail.value,
      codeError: ''
    })
  },

  /** 扫码登录 */
  scanLogin() {
    if (this.data.scanLoading) return;
    this.setData({ scanLoading: true, loginError: '' });

    wx.scanCode({
      onlyFromCamera: false,
      scanType: ['qrCode', 'barCode'],
      success: (res) => {
        const qrContent = res && res.result ? res.result : '';
        if (!qrContent) {
          wx.showToast({ title: '未识别到二维码内容', icon: 'none' });
          return;
        }
        wx.showLoading({ title: '正在登录...' });
        qrLogin(qrContent)
          .then((result) => {
            if (!result || !result.userInfo) {
              throw new Error('登录失败：未返回用户信息');
            }
            const token = result.token || 'default_token_' + Date.now();
            wx.setStorageSync('token', token);
            wx.setStorageSync('userInfo', {
              id: result.userInfo.id,
              phone: result.phoneNumber || result.userInfo.phone || '',
              loginTime: new Date().toISOString(),
              ...result.userInfo
            });
            wx.hideLoading();
            wx.reLaunch({ url: '/pages/category/category' });
            wx.showToast({ title: '登录成功', icon: 'success' });
          })
          .catch((error) => {
            console.error('扫码登录失败:', error);
            wx.hideLoading();
            this.setData({ loginError: error.message || '扫码登录失败' });
            wx.showToast({ title: error.message || '扫码登录失败', icon: 'none' });
          })
          .finally(() => {
            this.setData({ scanLoading: false });
          });
      },
      fail: (err) => {
        console.error('扫描失败:', err);
        this.setData({ scanLoading: false });
        const guide = '开发者工具通常不支持真实扫码，请使用“自定义扫码结果”，或真机调试。';
        wx.showActionSheet({
          itemList: ['输入自定义扫码结果', '使用示例二维码快速登录', '复制测试二维码链接'],
          success: (res) => {
            if (res.tapIndex === 0) {
              wx.showToast({ title: '在弹出的“自定义扫码结果”中输入：login:phone:13800138000', icon: 'none', duration: 4000 });
            } else if (res.tapIndex === 1) {
              this.mockQrLogin();
            } else if (res.tapIndex === 2) {
              const url = 'http://localhost:8080/api/auth/qrCode?content=login%3Aphone%3A13800138000';
              wx.setClipboardData({ data: url, success:() => wx.showToast({ title: '已复制，电脑浏览器打开给手机扫码', icon: 'none' }) });
            }
          },
          fail: () => {
            wx.showToast({ title: guide, icon: 'none' });
          }
        });
      }
    });
  },

  /**
   * 发送验证码
   */
  async sendVerificationCode() {
    if (!this.validatePhone()) {
      return
    }

    this.setData({ loading: true })

    try {
      // 调用真实API发送验证码
      await sendCode(this.data.phone)
      
      // 开始倒计时
      this.startCountdown()
      
      wx.showToast({
        title: '验证码已发送',
        icon: 'success'
      })
    } catch (error) {
      console.error('发送验证码失败:', error)
      wx.showToast({
        title: error.message || '发送失败，请重试',
        icon: 'none'
      })
    } finally {
      this.setData({ loading: false })
    }
  },

  /**
   * 开始倒计时
   */
  startCountdown() {
    let countdown = 300
    this.setData({ countdown })
    
    const timer = setInterval(() => {
      countdown--
      this.setData({ countdown })
      
      if (countdown <= 0) {
        clearInterval(timer)
        this.setData({ countdown: 0 })
      }
    }, 1000)
  },

  /**
   * 验证手机号格式
   */
  validatePhone() {
    const { phone } = this.data
    const phoneRegex = /^1[3-9]\d{9}$/
    
    if (!phone) {
      this.setData({ phoneError: '请输入手机号' })
      return false
    }
    
    if (!phoneRegex.test(phone)) {
      this.setData({ phoneError: '请输入正确的手机号' })
      return false
    }
    
    return true
  },

  /**
   * 验证验证码
   */
  validateCode() {
    const { verificationCode } = this.data
    
    if (!verificationCode) {
      this.setData({ codeError: '请输入验证码' })
      return false
    }
    
    if (verificationCode.length !== 6) {
      this.setData({ codeError: '验证码应为6位数字' })
      return false
    }
    
    return true
  },

  /**
   * 登录
   */
  async login() {
    if (!this.validatePhone() || !this.validateCode()) {
      return
    }

    this.setData({ 
      loading: true,
      loginError: ''
    })

    try {
      // 调用真实API验证登录
      const result = await verifyCode(this.data.phone, this.data.verificationCode)
      
      // 确保用户信息存在
      if (!result.userInfo) {
        throw new Error('登录失败：未返回用户信息');
      }
      
      // 保存登录信息
      const token = result.token || 'default_token_' + Date.now()
      wx.setStorageSync('token', token)
      wx.setStorageSync('userInfo', {
        id: result.userInfo.id,  // 确保存储用户ID
        phone: this.data.phone,
        loginTime: new Date().toISOString(),
        ...result.userInfo
      })
      
      // 登录成功，跳转到分类页面
      wx.reLaunch({
        url: '/pages/category/category'
      })
      
      wx.showToast({
        title: '登录成功',
        icon: 'success'
      })
    } catch (error) {
      console.error('登录失败:', error)
      this.setData({
        loginError: error.message || '登录失败，请检查验证码或重试'
      })
      wx.showToast({
        title: error.message || '登录失败',
        icon: 'none'
      })
    } finally {
      this.setData({ loading: false })
    }
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    // 页面显示时检查登录状态
    this.checkLoginStatus()
  }
})