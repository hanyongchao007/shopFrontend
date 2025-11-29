// 引入API模块
const cartApi = require('../../src/api/cart.js')
const addressApi = require('../../src/api/address.js')
const orderApi = require('../../src/api/order.js')

Page({
  data: {
    orderInfo: {
      items: [],
      totalPrice: 0,
      address: null
    },
    addressList: [],
    selectedAddressId: null,
    loading: false
  },

  onLoad: function(options) {
    console.log('订单确认页面加载，参数:', options);
    const totalPrice = options.totalPrice || 0
    this.setData({
      'orderInfo.totalPrice': parseFloat(totalPrice).toFixed(2)
    })
    this.loadCartData()
    this.loadAddressList()
  },

  onShow: function() {
    // 页面显示时加载地址列表，确保地址信息是最新的
    this.loadAddressList();
  },

  // 加载购物车数据
  loadCartData: function() {
    // 从本地存储获取用户信息
    const userInfo = wx.getStorageSync('userInfo')
    const token = wx.getStorageSync('token')
    
    if (!token || !userInfo) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      })
      setTimeout(() => {
        wx.reLaunch({
          url: '/pages/login/index'
        })
      }, 1500)
      return
    }

    // 统一使用用户ID，不再使用手机号
    const userId = userInfo.id
    
    if (!userId) {
      wx.showToast({
        title: '登录信息异常，请重新登录',
        icon: 'none'
      })
      return
    }

    this.setData({ loading: true })
    
    cartApi.getCartItems(userId).then(result => {
      console.log('获取购物车数据成功:', result);
      
      if (result && result.items && Array.isArray(result.items)) {
        // 获取所有选中的商品，而不是过滤selected字段（因为前端默认设置了selected:true）
        const selectedItems = result.items;
        console.log('选中的商品:', selectedItems);
        
        // 解析商品规格信息
        const itemsWithSpecs = selectedItems.map(item => {
          let specText = '';
          if (item.specifications) {
            try {
              const specObj = JSON.parse(item.specifications);
              specText = specObj.spec || item.specifications;
            } catch (e) {
              specText = item.specifications;
            }
          }
          
          return {
            ...item,
            specifications: specText,
            productImage: item.productImage || '/images/products/iphone15.jpg'
          };
        });
        
        this.setData({
          'orderInfo.items': itemsWithSpecs
        });
      } else {
        this.setData({
          'orderInfo.items': []
        });
      }
    }).catch(error => {
      console.error('获取购物车数据失败:', error);
      wx.showToast({
        title: '获取购物车数据失败',
        icon: 'none'
      });
      this.setData({
        'orderInfo.items': []
      });
    }).finally(() => {
      this.setData({ loading: false });
    });
  },

  // 加载地址列表
  loadAddressList: function() {
    const userInfo = wx.getStorageSync('userInfo');
    // 统一使用用户ID，不再使用手机号
    const userId = userInfo ? userInfo.id : null;
    
    if (!userId) {
      console.log('用户未登录，无法加载地址列表');
      return;
    }

    addressApi.getAddressList(userId).then(addressList => {
      console.log('获取地址列表成功:', addressList);
      this.setData({ addressList });
      
      // 如果当前没有选中地址，或者选中的地址不在列表中，则设置默认地址
      if (!this.data.selectedAddressId || 
          !addressList.find(addr => addr.id === this.data.selectedAddressId)) {
        // 设置默认地址
        if (addressList && addressList.length > 0) {
          const defaultAddress = addressList.find(addr => addr.isDefault) || addressList[0];
          this.setData({
            selectedAddressId: defaultAddress.id,
            'orderInfo.address': defaultAddress
          });
        }
      } else {
        // 确保orderInfo.address与selectedAddressId保持一致
        const currentAddress = addressList.find(addr => addr.id === this.data.selectedAddressId);
        if (currentAddress) {
          this.setData({
            'orderInfo.address': currentAddress
          });
        }
      }
    }).catch(error => {
      console.error('获取地址列表失败:', error);
      wx.showToast({
        title: '获取地址失败',
        icon: 'none'
      });
      this.setData({
        addressList: [],
        selectedAddressId: null,
        'orderInfo.address': null
      });
    });
  },

  // 选择地址
  selectAddress: function(e) {
    const addressId = e.currentTarget.dataset.id
    const address = this.data.addressList.find(addr => addr.id === addressId)
    this.setData({
      selectedAddressId: addressId,
      'orderInfo.address': address
    })
  },

  // 提交订单
  submitOrder: function() {
    const { orderInfo } = this.data
    
    if (!orderInfo.address) {
      wx.showToast({
        title: '请选择收货地址',
        icon: 'none'
      })
      return
    }

    if (!orderInfo.items || orderInfo.items.length === 0) {
      wx.showToast({
        title: '购物车为空',
        icon: 'none'
      })
      return
    }

    // 获取用户信息
    const userInfo = wx.getStorageSync('userInfo')
    // 统一使用用户ID，不再使用手机号
    const userId = userInfo ? userInfo.id : null
    
    if (!userId) {
      wx.showToast({
        title: '用户信息异常',
        icon: 'none'
      })
      return
    }

    const orderData = {
      userId: userId, // 统一使用用户ID
      items: orderInfo.items.map(item => ({
        productId: parseInt(item.productId),
        productName: item.productName || item.name || '未知商品',
        productImage: item.productImage || '/images/products/iphone15.jpg',
        specifications: item.specifications || '',
        quantity: parseInt(item.quantity),
        price: parseFloat(item.price)
      })),
      addressId: orderInfo.address.id,
      totalAmount: parseFloat(orderInfo.totalPrice),
      payAmount: parseFloat(orderInfo.totalPrice), // 添加payAmount字段
      freightAmount: 0 // 添加运费字段，默认为0
    }

    console.log('提交订单数据:', orderData);

    wx.showLoading({
      title: '提交中...'
    })

    // 调用真实的订单API
    orderApi.createOrder(orderData).then(result => {
      console.log('订单创建成功:', result);
      wx.hideLoading();
      
      wx.showToast({
        title: '订单创建成功',
        icon: 'success',
        duration: 2000,
        success: () => {
          // 清空购物车中的选中商品并跳转到订单列表
          setTimeout(() => {
            wx.redirectTo({
              url: `/pages/order/list`
            })
          }, 1500)
        }
      });
    }).catch(error => {
      console.error('订单创建失败:', error);
      wx.hideLoading();
      wx.showToast({
        title: error.message || '订单创建失败',
        icon: 'none'
      });
    });
  },

  // 管理地址
  manageAddress: function() {
    // 跳转到地址列表页面，并传递来源参数
    wx.navigateTo({
      url: '/pages/address/list?from=order'
    })
  },

  // 显示地址选择弹窗（备用方法）
  showAddressPicker: function() {
    const { addressList } = this.data;
    
    if (!addressList || addressList.length === 0) {
      wx.showToast({
        title: '暂无收货地址，请先添加',
        icon: 'none'
      });
      
      // 如果没有地址，直接跳转到地址管理页面
      wx.navigateTo({
        url: '/pages/address/list?from=order'
      });
      return;
    }
    
    // 构造地址选择项
    const addressItems = addressList.map(addr => {
      return `${addr.name} ${addr.phone}\n${addr.province}${addr.city}${addr.district}${addr.detail}`;
    });
    
    wx.showActionSheet({
      itemList: addressItems,
      itemColor: '#333',
      success: (res) => {
        const selectedIndex = res.tapIndex;
        const selectedAddress = addressList[selectedIndex];
        
        this.setData({
          selectedAddressId: selectedAddress.id,
          'orderInfo.address': selectedAddress
        });
      },
      fail: (res) => {
        console.log('用户取消选择地址');
      }
    });
  },

  // 返回购物车
  backToCart: function() {
    wx.navigateBack()
  }
})