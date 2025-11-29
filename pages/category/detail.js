// pages/category/detail.js - 商品详情页面

// 引入API模块
const productApi = require('../../src/api/product.js');
const cartApi = require('../../src/api/cart.js');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    // 商品详情
    product: {},
    // 相关商品
    relatedProducts: [],
    // 当前选中的规格
    selectedSpec: null,
    // 购买数量
    quantity: 1,
    // 加载状态
    loading: false,
    // 是否显示规格选择弹窗
    showSpecModal: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    console.log('商品详情页面加载，商品ID:', options.id);
    
    const productId = options.id;
    if (productId) {
      this.setData({ loading: true });
      this.loadProductDetail(productId);
    }
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    console.log('商品详情页面显示');
  },

  /**
   * 加载商品详情
   */
  loadProductDetail(productId) {
    console.log('开始加载商品详情...');
    
    productApi.getProductDetail(productId).then(product => {
      console.log('API返回的商品详情:', product);
      
      const p = product || {};
      if (!p.image) p.image = '/images/products/iphone15.jpg';
      if (!p.images || !Array.isArray(p.images) || p.images.length === 0) {
        p.images = [p.image];
      }
      this.setData({
        product: p,
        loading: false
      });
      
      // 加载相关商品
      this.loadRelatedProducts(productId);
    }).catch(error => {
      console.error('加载商品详情失败:', error);
      this.setData({ loading: false });
      
      wx.showToast({
        title: '商品详情加载失败',
        icon: 'none'
      });
    });
  },

  /**
   * 加载相关商品
   */
  loadRelatedProducts(productId) {
    try {
      // 这里可以调用相关商品API
      // 暂时使用模拟数据
      const mockRelatedProducts = [
        {
          id: 1,
          name: '相关商品1',
          price: 299,
          image: '/images/products/iphone15.jpg'
        },
        {
          id: 2,
          name: '相关商品2',
          price: 399,
          image: '/images/products/huawei.jpg'
        }
      ];
      
      this.setData({
        relatedProducts: mockRelatedProducts
      });
      
    } catch (error) {
      console.error('加载相关商品失败:', error);
      this.setData({
        relatedProducts: []
      });
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    const { product } = this.data;
    return {
      title: product.name || '商品详情',
      path: `/pages/category/detail?id=${product.id}`
    };
  },

  /**
   * 选择规格
   */
  selectSpec(e) {
    const spec = e.currentTarget.dataset.spec;
    console.log('选择规格:', spec);
    
    this.setData({
      selectedSpec: spec
    });
  },

  /**
   * 显示规格选择弹窗
   */
  showSpecModal() {
    this.setData({
      showSpecModal: true
    });
  },

  /**
   * 隐藏规格选择弹窗
   */
  hideSpecModal() {
    this.setData({
      showSpecModal: false
    });
  },

  /**
   * 增加数量
   */
  increaseQuantity() {
    const { quantity } = this.data;
    this.setData({
      quantity: quantity + 1
    });
  },

  /**
   * 减少数量
   */
  decreaseQuantity() {
    const { quantity } = this.data;
    if (quantity > 1) {
      this.setData({
        quantity: quantity - 1
      });
    }
  },

  /**
   * 加入购物车
   */
  addToCart() {
    const { product, selectedSpec, quantity } = this.data;
    
    if (!selectedSpec) {
      wx.showToast({
        title: '请选择规格',
        icon: 'none'
      });
      return;
    }
    
    // 检查登录状态
    const userInfo = wx.getStorageSync('userInfo');
    const token = wx.getStorageSync('token');
    
    if (!token || !userInfo) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      });
      setTimeout(() => {
        wx.reLaunch({
          url: '/pages/login/index'
        });
      }, 1500);
      return;
    }
    
    // 统一使用用户ID，不再使用手机号
    const userId = userInfo.id
    console.log('商品详情页面的用户信息:', userInfo);
    console.log('解析后的userId:', userId, typeof userId);
    if (!userId) {
      wx.showToast({
        title: '登录信息异常，请重新登录',
        icon: 'none'
      });
      return;
    }
    
    console.log('加入购物车:', { product, spec: selectedSpec, quantity, userId });
    
    // 调用购物车API
    cartApi.addToCart(userId, product.id, quantity, selectedSpec).then(() => {
      wx.showToast({
        title: '已加入购物车',
        icon: 'success'
      });
      
      // 关闭规格弹窗
      this.hideSpecModal();
    }).catch(error => {
      console.error('加入购物车失败:', error);
      wx.showToast({
        title: error.message || '加入购物车失败',
        icon: 'none'
      });
    });
  },

  /**
   * 立即购买
   */
  buyNow() {
    const { product, selectedSpec, quantity } = this.data;
    
    if (!selectedSpec) {
      wx.showToast({
        title: '请选择规格',
        icon: 'none'
      });
      return;
    }
    
    console.log('立即购买:', { product, spec: selectedSpec, quantity });
    
    // 跳转到订单确认页面
    wx.navigateTo({
      url: `/pages/order/confirm?productId=${product.id}&spec=${selectedSpec}&quantity=${quantity}`
    });
    
    // 关闭规格弹窗
    this.hideSpecModal();
  },

  /**
   * 跳转到相关商品详情
   */
  goToRelatedProduct(e) {
    const productId = e.currentTarget.dataset.id;
    console.log('跳转到相关商品详情:', productId);
    
    wx.navigateTo({
      url: `/pages/category/detail?id=${productId}`
    });
  }
})