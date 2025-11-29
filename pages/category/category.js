// pages/category/category.js - 分类页面

// 引入API模块
const categoryApi = require('../../src/api/category.js');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    // 分类数据（包含子分类）
    categories: [],
    // 当前选中分类
    currentCategory: 'all',
    // 当前选中子分类
    currentSubcategory: 'all',
    // 当前显示的子分类列表
    currentSubcategories: [],
    // 商品列表
    products: [],
    // 过滤后的商品列表
    filteredProducts: [],
    // 推荐商品
    recommendProducts: [],
    // 搜索关键词
    searchKeyword: '',
    // 加载状态
    loading: false,
    // 是否有更多数据
    hasMore: true,
    // 当前页码
    currentPage: 1
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    console.log('分类页面加载 - onLoad 被调用');
    
    // 检查登录状态
    const isLoggedIn = this.checkLoginStatus();
    if (!isLoggedIn) {
      console.log('用户未登录，跳转到登录页');
      return;
    }
    
    console.log('用户已登录，开始初始化数据');
    
    // 在页面加载时也初始化数据，确保页面首次加载时能正确显示
    this.loadCategories();
    this.updateSubcategories();
    this.loadProducts();
  },

  /**
   * 检查登录状态
   */
  checkLoginStatus() {
    try {
      const token = wx.getStorageSync('token')
      if (!token) {
        console.log('未登录，跳转到登录页')
        wx.showToast({
          title: '请先登录',
          icon: 'none'
        })
        wx.reLaunch({
          url: '/pages/login/index'
        })
        return false
      }
      return true
    } catch (error) {
      console.error('检查登录状态出错:', error)
      wx.reLaunch({
        url: '/pages/login/index'
      })
      return false
    }
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    console.log('分类页面显示 - onShow 被调用');
    
    // 检查登录状态，未登录则跳转
    const isLoggedIn = this.checkLoginStatus();
    if (!isLoggedIn) {
      console.log('用户未登录，跳转到登录页');
      return;
    }
    
    console.log('用户已登录，开始加载数据');
    
    // 检查是否有缓存的页面状态
    const cachedState = wx.getStorageSync('categoryPageState');
    
    // 确保分类数据已加载
    if (this.data.categories.length === 0) {
      console.log('分类数据为空，重新加载');
      this.loadCategories();
    }
    
    if (cachedState) {
      console.log('恢复缓存的页面状态:', cachedState);
      this.setData({
        currentCategory: cachedState.currentCategory,
        currentSubcategory: cachedState.currentSubcategory,
        searchKeyword: cachedState.searchKeyword
      });
      // 清除缓存
      wx.removeStorageSync('categoryPageState');
      
      // 更新子分类数据（需要在设置状态后调用）
      this.updateSubcategories();
    } else {
      // 如果没有缓存状态，确保子分类数据正确更新
      this.updateSubcategories();
    }
    
    // 加载商品数据
    this.loadProducts();
    
    console.log('分类页面数据加载完成');
  },

  /**
   * 加载分类数据
   */
  loadCategories() {
    console.log('开始加载分类数据...');
    
    categoryApi.getAllCategories().then(categories => {
      console.log('API返回的分类数据:', categories);
      
      // 确保categories是一个数组
      const validCategories = Array.isArray(categories) ? categories : [];
      
      // 如果API返回空数组，说明后端没有数据，这里不再使用模拟数据
      if (validCategories.length === 0) {
        console.log('API返回空数组，请检查后端数据');
        wx.showToast({
          title: '暂无分类数据',
          icon: 'none'
        });
      }
      
      // 设置第一个分类为默认选中
      const firstCategory = validCategories[0];
      
      this.setData({
        categories: validCategories,
        currentCategory: firstCategory ? firstCategory.id : 'all'
      });
      
      console.log('分类数据加载成功，长度:', validCategories.length);
    }).catch(error => {
      console.error('加载分类数据失败:', error);
      
      this.setData({
        categories: [],
        currentCategory: 'all'
      });
      
      wx.showToast({
        title: '分类数据加载失败',
        icon: 'none'
      });
    });
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {
    console.log('下拉刷新');
    this.setData({
      currentPage: 1,
      hasMore: true
    })
    this.loadProducts().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {
    console.log('上拉触底');
    if (this.data.hasMore && !this.data.loading) {
      this.loadMoreProducts();
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    return {
      title: '商品分类',
      path: '/pages/category/category'
    };
  },

  /**
   * 加载商品数据
   */
  loadProducts() {
    this.setData({ loading: true });
    
    // 根据当前分类和子分类调用不同的API
    const { currentCategory, currentSubcategory, currentPage } = this.data;
    
    // 判断当前子分类是否属于当前分类的子分类
    const currentCategoryData = this.data.categories.find(cat => cat.id == currentCategory);
    const isSubcategory = currentCategoryData && 
                         currentCategoryData.subcategories && 
                         currentCategoryData.subcategories.some(sub => sub.id == currentSubcategory);
    
    // 只有选择子分类才能查到产品，去掉通过主分类查询产品的逻辑
    if (isSubcategory) {
      // 如果当前选择的是子分类，使用子分类API
      categoryApi.getProductsBySubcategory(
        currentCategory,
        currentSubcategory,
        currentPage,
        10
      ).then(productsData => {
        this.handleProductsData(productsData);
      }).catch(error => {
        this.handleProductsError(error);
      });
    } else {
      // 如果没有选择子分类，显示空商品列表
      this.setData({
        products: [],
        filteredProducts: [],
        recommendProducts: [],
        hasMore: false,
        loading: false
      });
      return;
    }
  },

  /**
   * 处理商品数据响应
   */
  handleProductsData: function(productsData) {
    // 解析API返回的数据结构
    console.log('API返回的数据结构:', productsData);
    
    // 提取商品数据（后端返回格式：{"success": true, "data": {"products": [...]}}）
    const productList = (productsData.data && productsData.data.products) || [];
    const totalPages = (productsData.data && productsData.data.totalPages) || 1;
    
    // 处理搜索关键词过滤
    let filteredProducts = productList;
    if (this.data.searchKeyword) {
      const keyword = this.data.searchKeyword.toLowerCase();
      filteredProducts = productList.filter(product => 
        product && product.name && (
          product.name.toLowerCase().includes(keyword) || 
          (product.description && product.description.toLowerCase().includes(keyword))
        )
      );
    }
    
    // 推荐商品（取前3个）
    const recommendProducts = productList.slice(0, 3);
    
    this.setData({
      products: productList,
      filteredProducts: filteredProducts,
      recommendProducts,
      hasMore: this.data.currentPage < totalPages,
      loading: false
    });
  },

  /**
   * 处理商品数据加载错误
   */
  handleProductsError: function(error) {
    console.error('加载商品数据失败:', error);
    this.setData({ loading: false });
    wx.showToast({
      title: '商品数据加载失败',
      icon: 'none'
    });
  },

  /**
   * 加载更多商品
   */
  loadMoreProducts() {
    if (this.data.loading || !this.data.hasMore) return;
    
    this.setData({ loading: true });
    
    const nextPage = this.data.currentPage + 1;
    
    // 判断当前子分类是否属于当前分类的子分类
    const currentCategoryData = this.data.categories.find(cat => cat.id == this.data.currentCategory);
    const isSubcategory = currentCategoryData && 
                         currentCategoryData.subcategories && 
                         currentCategoryData.subcategories.some(sub => sub.id == this.data.currentSubcategory);
    
    // 只有选择子分类才能加载更多产品
    if (isSubcategory) {
      categoryApi.getProductsBySubcategory(
        this.data.currentCategory,
        this.data.currentSubcategory,
        nextPage,
        10
      ).then(productsData => {
        // 解析API返回的数据结构
        console.log('加载更多API返回的数据结构:', productsData);
        
        // 提取商品数据（后端返回格式：{"success": true, "data": {"products": [...]}}）
        const productList = (productsData.data && productsData.data.products) || [];
        const totalPages = (productsData.data && productsData.data.totalPages) || 1;
        
        // 处理搜索关键词过滤
        let filteredProducts = productList;
        if (this.data.searchKeyword) {
          const keyword = this.data.searchKeyword.toLowerCase();
          filteredProducts = productList.filter(product => 
            product && product.name && (
              product.name.toLowerCase().includes(keyword) || 
              (product.description && product.description.toLowerCase().includes(keyword))
            )
          );
        }
        
        const hasMore = nextPage < totalPages;
        
        this.setData({
          filteredProducts: [...this.data.filteredProducts, ...filteredProducts],
          currentPage: nextPage,
          hasMore,
          loading: false
        });
      }).catch(error => {
        console.error('加载更多商品失败:', error);
        this.setData({ loading: false });
        wx.showToast({
          title: '加载更多失败',
          icon: 'none'
        });
      });
    } else {
      // 如果没有选择子分类，停止加载更多
      this.setData({ loading: false });
      return;
    }
  },

  /**
   * 搜索输入处理
   */
  onSearchInput(e) {
    this.setData({
      searchKeyword: e.detail.value
    });
  },

  /**
   * 执行搜索
   */
  handleSearch() {
    console.log('执行搜索，关键词:', this.data.searchKeyword);
    this.setData({
      currentPage: 1,
      hasMore: true
    });
    this.loadProducts();
  },

  /**
   * 切换分类
   */
  switchCategory(e) {
    const category = e.currentTarget.dataset.category;
    console.log('切换到分类:', category);
    
    this.setData({
      currentCategory: category,
      currentPage: 1,
      hasMore: true
    });
    
    // 更新子分类列表
    this.updateSubcategories();
    
    // 自动选择第一个子分类，如果没有子分类则加载该分类商品
    const { categories } = this.data;
    const currentCategoryData = categories.find(cat => cat.id == category);
    if (currentCategoryData && currentCategoryData.subcategories && currentCategoryData.subcategories.length > 0) {
      // 有子分类，选择第一个
      const firstSubcategory = currentCategoryData.subcategories[0];
      this.setData({
        currentSubcategory: firstSubcategory.id
      });
    } else {
      // 没有子分类，直接加载该分类商品
      this.setData({
        currentSubcategory: category
      });
    }
    
    this.loadProducts();
  },

  /**
   * 切换子分类
   */
  switchSubcategory(e) {
    const subcategory = e.currentTarget.dataset.subcategory;
    console.log('切换到子分类:', subcategory);
    console.log('当前主分类:', this.data.currentCategory);
    
    this.setData({
      currentSubcategory: subcategory,
      currentPage: 1,
      hasMore: true
    });
    
    this.loadProducts();
  },

  /**
   * 更新子分类列表
   */
  updateSubcategories() {
    const { categories, currentCategory } = this.data;
    const currentCategoryData = categories.find(cat => cat.id == currentCategory);
    
    if (currentCategoryData && currentCategoryData.subcategories) {
      this.setData({
        currentSubcategories: currentCategoryData.subcategories
      });
    } else {
      this.setData({
        currentSubcategories: []
      });
    }
  },

  /**
   * 跳转到商品详情页
   */
  goToProductDetail(e) {
    const productId = e.currentTarget.dataset.id;
    console.log('跳转到商品详情:', productId);
    
    // 记录当前页面状态，以便返回时恢复
    const currentState = {
      currentCategory: this.data.currentCategory,
      currentSubcategory: this.data.currentSubcategory,
      searchKeyword: this.data.searchKeyword
    };
    
    // 保存当前状态到缓存
    wx.setStorageSync('categoryPageState', currentState);
    
    // 跳转到商品详情页
    wx.navigateTo({
      url: `/pages/category/detail?id=${productId}`
    });
  }
})