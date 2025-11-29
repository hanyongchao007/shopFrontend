// pages/home/home.js
import productApi from '../../src/api/product.js';

Page({
  /**
   * 页面的初始数据
   */
  data: {
    // 搜索关键词
    searchKeyword: '',
    // 轮播图数据
    swiperList: [
      {
        id: 1,
        image: '/images/banner/xinpinshangshi.png',
        title: '新品上市',
        link: ''
      },
      {
        id: 2,
        image: '/images/banner/xianshitehui.png',
        title: '限时特惠',
        link: ''
      },
      {
        id: 3,
        image: '/images/banner/rementuijian.png',
        title: '热门推荐',
        link: ''
      }
    ],
    // 当前选项卡
    currentTab: 'recommend',
    // 精选推荐商品
    recommendProducts: [],
    // 销量最高商品
    hotProducts: [],
    // 加载状态
    loading: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    console.log('首页加载');
    this.loadHomeData();
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    console.log('首页显示');
  },

  /**
   * 加载首页数据
   */
  async loadHomeData() {
    this.setData({ loading: true });
    
    try {
      // 加载精选推荐商品
      const recommendData = await this.getRecommendProducts();
      // 加载销量最高商品
      const hotData = await this.getHotProducts();
      
      // 确保每个商品都有图片，若无则使用本地占位图
      const withImage = (arr) => (arr || []).map((it, idx) => ({
        ...it,
        image: it.image || (idx % 2 === 0 ? '/images/products/iphone15.jpg' : '/images/products/huawei.jpg')
      }));

      this.setData({
        recommendProducts: withImage(recommendData),
        hotProducts: withImage(hotData),
        loading: false
      });
      
      console.log('首页数据加载成功');
    } catch (error) {
      console.error('首页数据加载失败:', error);
      this.setData({ loading: false });
      
      // 数据加载失败，显示空数据
      this.setData({
        recommendProducts: [],
        hotProducts: []
      });
      
      wx.showToast({
        title: '数据加载失败',
        icon: 'none'
      });
    }
  },

  /**
   * 获取精选推荐商品
   */
  async getRecommendProducts() {
    try {
      // 调用API获取推荐商品
      const result = await productApi.getRecommendProducts();
      return result || [];
    } catch (error) {
      console.error('获取推荐商品失败:', error);
      return [];
    }
  },

  /**
   * 获取销量最高商品
   */
  async getHotProducts() {
    try {
      // 调用API获取热销商品
      const result = await productApi.getHotProducts();
      return result || [];
    } catch (error) {
      console.error('获取热销商品失败:', error);
      return [];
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
    const keyword = this.data.searchKeyword;
    if (keyword.trim()) {
      console.log('执行搜索，关键词:', keyword);
      // 跳转到搜索页面或显示搜索结果
      wx.navigateTo({
        url: `/pages/product/product?keyword=${encodeURIComponent(keyword)}`
      });
    }
  },

  /**
   * 切换选项卡
   */
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    console.log('切换到选项卡:', tab);
    
    this.setData({
      currentTab: tab
    });
  },

  /**
   * 跳转到商品详情页
   */
  goToProductDetail(e) {
    const productId = e.currentTarget.dataset.id;
    console.log('跳转到商品详情:', productId);
    
    wx.navigateTo({
      url: `/pages/product/detail?id=${productId}`
    });
  },

  /**
   * 轮播图点击事件
   */
  onSwiperTap(e) {
    const index = e.detail.current;
    const banner = this.data.swiperList[index];
    console.log('点击轮播图:', banner);
    
    if (banner.link) {
      // 跳转到对应的活动页面
      wx.navigateTo({
        url: banner.link
      });
    }
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {
    console.log('下拉刷新');
    this.loadHomeData().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    return {
      title: '商城首页',
      path: '/pages/home/home'
    };
  }
})