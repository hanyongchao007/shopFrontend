let cartApi = null

// 加载API模块
try {
  cartApi = require('../../src/api/cart.js')
  console.log('购物车API模块加载成功:', cartApi)
} catch (error) {
  console.error('购物车API模块加载失败:', error)
}

Page({
  data: {
    cartList: [], // 购物车列表
    totalPrice: 0, // 总价格
    selectedAll: false, // 是否全选
    selectedCount: 0, // 选中商品数量
    loading: false, // 加载状态
  },

  onLoad: function() {
    // 页面加载时的初始化工作
  },

  onShow: function() {
    console.log('购物车页面显示')
    // 每次页面显示时重新加载购物车数据
    this.loadCartData()
  },

  // 加载购物车数据
  loadCartData() {
    // 从本地存储获取用户信息
    const userInfo = wx.getStorageSync('userInfo')
    const token = wx.getStorageSync('token')
    
    // 验证登录状态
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
    console.log('用户信息:', userInfo)
    console.log('解析后的userId:', userId, typeof userId)
    
    if (!userId) {
      wx.showToast({
        title: '登录信息异常，请重新登录',
        icon: 'none'
      })
      wx.removeStorageSync('token')
      wx.removeStorageSync('userInfo')
      setTimeout(() => {
        wx.reLaunch({
          url: '/pages/login/index'
        })
      }, 1500)
      return
    }

    this.setData({ loading: true });
    
    // 使用真实API调用
    if (cartApi && cartApi.getCartItems) {
      cartApi.getCartItems(userId).then(result => {
        console.log('购物车API响应:', result)
        console.log('响应类型:', typeof result)
        console.log('是否有items属性:', !!result && !!result.items)
        console.log('items是否为数组:', Array.isArray(result && result.items))
        
        let cartItems = []
        if (result && result.items && Array.isArray(result.items)) {
          console.log('原始购物车商品:', result.items)
          cartItems = result.items.map(item => {
            console.log('处理商品:', item)
            return {
              id: item.id,
              productId: item.productId,
              productName: item.productName || '未知商品',
              price: parseFloat(item.price) || 0,
              productImage: item.productImage || '/images/products/iphone15.jpg',
              quantity: parseInt(item.quantity) || 1,
              selected: item.selected !== undefined ? item.selected : true,
              specifications: item.specifications || ''
            }
          })
          console.log('处理后的购物车商品:', cartItems)
        } else {
          console.log('购物车数据格式异常:', result)
        }
        
        console.log('处理后的购物车数据:', cartItems)
        this.setData({
          cartList: cartItems
        })
      }).catch(error => {
        console.error('获取购物车数据失败:', error)
        console.error('错误堆栈:', error.stack)
        wx.showToast({
          title: error.message || '获取购物车数据失败',
          icon: 'none',
          duration: 3000
        })
        
        // 如果API失败，设置空购物车避免白屏
        this.setData({
          cartList: []
        })
      }).finally(() => {
        this.setData({ loading: false })
        this.calculateTotalPrice()
        this.checkSelectedAll()
      })
    } else {
      // API不可用时显示错误
      console.error('购物车API不可用:', cartApi)
      this.setData({ loading: false })
      wx.showToast({
        title: '购物车服务暂时不可用',
        icon: 'none',
        duration: 3000
      })
      
      // 设置空购物车避免白屏
      this.setData({
        cartList: []
      })
    }
  },

  // 更新商品数量
  updateQuantity: function(e) {
    console.log('updateQuantity 被调用')
    console.log('事件对象:', e)
    
    if (!e || !e.currentTarget || !e.currentTarget.dataset) {
      console.error('事件对象异常:', e)
      return
    }
    
    const { id, type } = e.currentTarget.dataset
    const { cartList } = this.data
    const index = cartList.findIndex(item => item.id === id)
    
    console.log('参数 - id:', id, 'type:', type, 'index:', index)
    
    if (index === -1) return

    let newQuantity = cartList[index].quantity
    if (type === 'increase') {
      newQuantity += 1
    } else if (type === 'decrease' && newQuantity > 1) {
      newQuantity -= 1
    }

    if (newQuantity !== cartList[index].quantity) {
      cartList[index].quantity = newQuantity
      this.setData({ cartList })
      this.calculateTotalPrice()
      
      // 使用真实API更新服务器数据
      if (cartApi && cartApi.updateCartItem) {
        cartApi.updateCartItem(id, newQuantity).catch(error => {
          console.error('更新购物车失败:', error)
          wx.showToast({
            title: '更新失败',
            icon: 'none'
          })
        })
      }
    }
  },

  // 选择/取消选择商品
  toggleSelect: function(e) {
    const { id } = e.currentTarget.dataset
    const { cartList } = this.data
    const index = cartList.findIndex(item => item.id === id)
    
    if (index !== -1) {
      const newSelectedState = !cartList[index].selected
      cartList[index].selected = newSelectedState
        this.setData({ cartList })
        this.calculateTotalPrice()
      
      // 使用真实API更新选中状态 - 注意：这里可能需要单独的选中状态API
      if (cartApi && cartApi.updateCartItem) {
        cartApi.updateCartItem(id, { selected: newSelectedState }).catch(error => {
          console.error('更新选中状态失败:', error)
          wx.showToast({
            title: '更新失败',
            icon: 'none'
          })
        })
      }
    }
  },

  // 全选/取消全选
  toggleSelectAll: function() {
    const { cartList, selectedAll } = this.data
    const newSelectedAll = !selectedAll
    
    cartList.forEach(item => {
      item.selected = newSelectedAll
    })
    
    this.setData({
      cartList,
      selectedAll: newSelectedAll
    })
    this.calculateTotalPrice()
    
    // 使用真实API更新所有商品的选中状态
    if (cartApi && cartApi.updateCartItem) {
      const updatePromises = cartList.map(item => 
        cartApi.updateCartItem(item.id, { selected: newSelectedAll })
      )
      
      Promise.all(updatePromises).catch(error => {
        console.error('更新全选状态失败:', error)
        wx.showToast({
          title: '部分更新失败',
          icon: 'none'
        })
      })
    }
  },

  // 检查是否全选
  checkSelectedAll: function() {
    const { cartList } = this.data
    const selectedAll = cartList.length > 0 && cartList.every(item => item.selected)
    this.setData({ selectedAll })
  },

  // 计算选中商品数量
  calculateSelectedCount: function() {
    const { cartList } = this.data
    const selectedCount = cartList.filter(item => item.selected).length
    this.setData({ selectedCount })
  },

  // 计算总价格
  calculateTotalPrice: function() {
    const { cartList } = this.data
    let totalPrice = 0
    
    cartList.forEach(item => {
      if (item.selected) {
        totalPrice += item.price * item.quantity
      }
    })
    
    this.setData({ 
      totalPrice: totalPrice.toFixed(2)
    })
    this.calculateSelectedCount()
  },

  // 删除商品
  deleteItem: function(e) {
    const { id } = e.currentTarget.dataset
    const { cartList } = this.data
    
    wx.showModal({
      title: '提示',
      content: '确定要删除该商品吗？',
      success: (res) => {
        if (res.confirm) {
          const index = cartList.findIndex(item => item.id === id)
          if (index !== -1) {
            // 先更新UI
            cartList.splice(index, 1)
            this.setData({ cartList })
            this.calculateTotalPrice()
            this.checkSelectedAll()
            
            // 使用真实API删除服务器数据
            if (cartApi && cartApi.removeCartItem) {
              cartApi.removeCartItem(id).catch(error => {
                console.error('删除购物车商品失败:', error)
                wx.showToast({
                  title: '删除失败',
                  icon: 'none'
                })
                // 重新加载数据恢复
                this.loadCartData()
              })
            }
          }
        }
      }
    })
  },

  // 去结算
  goToCheckout: function() {
    const { cartList } = this.data
    const selectedItems = cartList.filter(item => item.selected)
    
    if (selectedItems.length === 0) {
      wx.showToast({
        title: '请选择商品',
        icon: 'none'
      })
      return
    }
    
    // 计算选中商品总价（以当前选中项为准）
    const selectedTotalPrice = selectedItems.reduce((sum, it) => {
      const p = parseFloat(it.price) || 0
      const q = parseInt(it.quantity) || 0
      return sum + p * q
    }, 0)

    console.log('准备结算，选中商品:', selectedItems, '总价:', selectedTotalPrice)
    
    // 跳转到订单确认页，传递总价
    wx.navigateTo({
      url: `/pages/order/confirm?totalPrice=${selectedTotalPrice.toFixed(2)}`
    })
  },

  // 返回上一页
  backToPrevious: function() {
    console.log('返回按钮被点击');
    const pages = getCurrentPages();
    console.log('当前页面栈:', pages.length);
    
    if (pages.length > 1) {
      // 如果有上一页，则返回
      wx.navigateBack({
        delta: 1,
        success: function() {
          console.log('返回成功');
        },
        fail: function(err) {
          console.error('返回失败:', err);
          // 如果返回失败，跳转到首页
          wx.switchTab({
            url: '/pages/home/home'
          });
        }
      });
    } else {
      // 如果没有上一页，直接跳转到首页
      console.log('没有上一页，跳转到首页');
      wx.switchTab({
        url: '/pages/home/home'
      });
    }
  },

  // 继续购物
  continueShopping: function() {
    wx.switchTab({
      url: '/pages/home/home'
    })
  }
})