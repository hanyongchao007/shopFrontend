// pages/address/list.js
const app = getApp()
const addressApi = require('../../src/api/address.js')

Page({
  data: {
    addressList: [],
    fromOrder: false // 是否从订单页面跳转过来
  },

  onLoad: function(options) {
    // 检查是否从订单页面跳转过来
    if (options.from === 'order') {
      this.setData({
        fromOrder: true
      })
    }
  },

  onShow: function() {
    this.loadAddressList()
  },

  // 加载地址列表
  loadAddressList: function() {
    const userInfo = wx.getStorageSync('userInfo') || app.globalData.userInfo
    if (!userInfo) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      })
      return
    }
    
    // 检查用户ID是否存在，统一使用用户ID
    if (!userInfo.id) {
      wx.showToast({
        title: '用户信息不完整，请重新登录',
        icon: 'none'
      })
      return
    }

    addressApi.getAddressList(userInfo.id).then(addressList => {
      console.log('获取地址列表成功:', addressList)
      this.setData({
        addressList: addressList || []
      })
    }).catch(error => {
      console.error('获取地址列表失败:', error)
      wx.showToast({
        title: '获取地址列表失败: ' + (error.message || ''),
        icon: 'none'
      })
      this.setData({
        addressList: []
      })
    })
  },

  // 返回上一页
  backToPrevious: function() {
    wx.navigateBack()
  },

  // 选择地址（从订单页面跳转过来时使用）
  selectAddress: function(e) {
    if (!this.data.fromOrder) return
    
    const index = e.currentTarget.dataset.index
    const selectedAddress = this.data.addressList[index]
    
    console.log('选择地址:', index, selectedAddress)
    
    // 将选中的地址传递回订单页面
    const pages = getCurrentPages()
    console.log('当前页面栈:', pages)
    
    if (pages.length >= 2) {
      const orderPage = pages[pages.length - 2] // 获取订单页面实例
      console.log('订单页面:', orderPage)
      
      if (orderPage) {
        // 使用完整的路径来确保正确设置数据
        orderPage.setData({
          selectedAddressId: selectedAddress.id,
          'orderInfo.address': selectedAddress
        }, () => {
          console.log('地址设置成功')
          // 返回订单页面
          wx.navigateBack()
        })
        return
      }
    }
    
    // 如果无法找到订单页面，直接返回
    wx.navigateBack()
  },

  // 添加地址
  addAddress: function() {
    wx.navigateTo({
      url: '/pages/address/edit?type=add'
    })
  },

  // 编辑地址
  editAddress: function(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/address/edit?type=edit&id=${id}`
    })
  },

  // 删除地址
  deleteAddress: function(e) {
    const id = e.currentTarget.dataset.id
    const userInfo = wx.getStorageSync('userInfo') || app.globalData.userInfo
    
    if (!userInfo) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      })
      return
    }
    
    // 统一使用用户ID，不再使用手机号
    if (!userInfo.id) {
      wx.showToast({
        title: '用户信息不完整',
        icon: 'none'
      })
      return
    }
    
    wx.showModal({
      title: '提示',
      content: '确定要删除这个收货地址吗？',
      success: (res) => {
        if (res.confirm) {
          // 统一使用用户ID，不再使用手机号
          addressApi.deleteAddress(userInfo.id, id).then(() => {
            wx.showToast({
              title: '删除成功',
              icon: 'success'
              })
            // 重新加载地址列表
            this.loadAddressList()
          }).catch(error => {
            console.error('删除地址失败:', error)
            wx.showToast({
              title: '删除失败',
              icon: 'none'
            })
          })
        }
      }
    })
  },

  // 设置默认地址
  setDefault: function(e) {
    const id = e.currentTarget.dataset.id
    const userInfo = wx.getStorageSync('userInfo') || app.globalData.userInfo
    
    if (!userInfo) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      })
      return
    }
    
    // 统一使用用户ID，不再使用手机号
    if (!userInfo.id) {
      wx.showToast({
        title: '用户信息不完整',
        icon: 'none'
      })
      return
    }
    
    // 统一使用用户ID，不再使用手机号
    addressApi.setDefaultAddress(userInfo.id, id).then(() => {
      wx.showToast({
        title: '设置成功',
        icon: 'success'
      })
      // 重新加载地址列表
      this.loadAddressList()
    }).catch(error => {
      console.error('设置默认地址失败:', error)
      wx.showToast({
        title: '设置失败',
        icon: 'none'
      })
    })
  }
})