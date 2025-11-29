// pages/address/edit.js
const app = getApp()
const addressApi = require('../../src/api/address.js')

Page({
  data: {
    isAdd: true, // 是否为新增模式
    addressId: null, // 地址ID（编辑模式下使用）
    address: {
      name: '',
      phone: '',
      province: '',
      city: '',
      district: '',
      detail: '',
      isDefault: false
    },
    region: ['', '', '']
  },

  onLoad: function(options) {
    const type = options.type // 'add' 或 'edit'
    const id = options.id // 地址ID（编辑模式下使用）
    
    if (type === 'edit' && id) {
      this.setData({
        isAdd: false,
        addressId: id
      })
      this.loadAddressDetail(id)
    }
  },

  // 加载地址详情（编辑模式下使用）
  loadAddressDetail: function(id) {
    const userInfo = wx.getStorageSync('userInfo') || app.globalData.userInfo
    if (!userInfo) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      })
      return
    }

    addressApi.getAddressList(userInfo.id).then(addressList => {
      const address = addressList.find(item => item.id == id)
      if (address) {
        this.setData({
          address: {
            name: address.name || '',
            phone: address.phone || '',
            province: address.province || '',
            city: address.city || '',
            district: address.district || '',
            detail: address.detail || '',
            isDefault: address.isDefault == 1
          },
          region: [address.province || '', address.city || '', address.district || '']
        })
      }
    }).catch(error => {
      console.error('获取地址详情失败:', error)
      wx.showToast({
        title: '获取地址详情失败',
        icon: 'none'
      })
    })
  },

  // 返回上一页
  backToPrevious: function() {
    wx.navigateBack()
  },

  // 输入收货人姓名
  onNameInput: function(e) {
    this.setData({
      'address.name': e.detail.value
    })
  },

  // 输入手机号码
  onPhoneInput: function(e) {
    this.setData({
      'address.phone': e.detail.value
    })
  },

  // 选择地区
  onRegionChange: function(e) {
    const region = e.detail.value
    this.setData({
      region: region,
      'address.province': region[0],
      'address.city': region[1],
      'address.district': region[2]
    })
  },

  // 输入详细地址
  onDetailInput: function(e) {
    this.setData({
      'address.detail': e.detail.value
    })
  },

  // 设置默认地址
  onDefaultChange: function(e) {
    this.setData({
      'address.isDefault': e.detail.value
    })
  },

  // 保存地址
  saveAddress: function() {
    const { address, isAdd, addressId } = this.data
    const userInfo = wx.getStorageSync('userInfo') || app.globalData.userInfo
    
    // 表单验证
    if (!address.name) {
      wx.showToast({
        title: '请输入收货人姓名',
        icon: 'none'
      })
      return
    }
    
    if (!address.phone) {
      wx.showToast({
        title: '请输入手机号码',
        icon: 'none'
      })
      return
    }
    
    // 简单手机号验证
    if (!/^1[3-9]\d{9}$/.test(address.phone)) {
      wx.showToast({
        title: '手机号格式不正确',
        icon: 'none'
      })
      return
    }
    
    if (!address.province || !address.city || !address.district) {
      wx.showToast({
        title: '请选择所在地区',
        icon: 'none'
      })
      return
    }
    
    if (!address.detail) {
      wx.showToast({
        title: '请输入详细地址',
        icon: 'none'
      })
      return
    }
    
    // 更严格的用户信息检查
    if (!userInfo) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      })
      return
    }
    
    // 确保用户ID存在
    if (!userInfo.id) {
      wx.showToast({
        title: '用户信息不完整',
        icon: 'none'
      })
      return
    }
    
    // 构造请求数据，统一使用用户ID
    const addressData = {
      userId: userInfo.id, // 统一使用用户ID，不再使用手机号
      name: address.name,
      phone: address.phone,
      province: address.province,
      city: address.city,
      district: address.district,
      detail: address.detail,
      isDefault: address.isDefault ? 1 : 0
    }
    
    wx.showLoading({
      title: '保存中...'
    })
    
    if (isAdd) {
      // 新增地址
      addressApi.addAddress(addressData).then(() => {
        wx.hideLoading()
        wx.showToast({
          title: '保存成功',
          icon: 'success'
        })
        // 检查是否从订单页面跳转过来
        const pages = getCurrentPages()
        if (pages.length >= 3) {
          const orderPage = pages[pages.length - 3] // 获取订单页面实例
          if (orderPage && orderPage.route && orderPage.route.includes('order/confirm')) {
            // 如果是从订单页面跳转过来，返回到地址列表页面后自动选择新增的地址
            setTimeout(() => {
              wx.navigateBack()
            }, 1500)
            return
          }
        }
        // 返回地址列表页面
        setTimeout(() => {
          wx.navigateBack()
        }, 1500)
      }).catch(error => {
        wx.hideLoading()
        console.error('新增地址失败:', error)
        wx.showToast({
          title: error.message || '保存失败',
          icon: 'none'
        })
      })
    } else {
      // 编辑地址
      addressApi.updateAddress(addressId, addressData).then(() => {
        wx.hideLoading()
        wx.showToast({
          title: '保存成功',
          icon: 'success'
        })
        // 检查是否从订单页面跳转过来
        const pages = getCurrentPages()
        if (pages.length >= 3) {
          const orderPage = pages[pages.length - 3] // 获取订单页面实例
          if (orderPage && orderPage.route && orderPage.route.includes('order/confirm')) {
            // 如果是从订单页面跳转过来，返回到地址列表页面后自动选择编辑的地址
            setTimeout(() => {
              wx.navigateBack()
            }, 1500)
            return
          }
        }
        // 返回地址列表页面
        setTimeout(() => {
          wx.navigateBack()
        }, 1500)
      }).catch(error => {
        wx.hideLoading()
        console.error('编辑地址失败:', error)
        wx.showToast({
          title: error.message || '保存失败',
          icon: 'none'
        })
      })
    }
  },

  // 删除地址
  deleteAddress: function() {
    const { addressId } = this.data
    const userInfo = wx.getStorageSync('userInfo') || app.globalData.userInfo
    
    if (!userInfo) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      })
      return
    }
    
    // 确保用户ID存在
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
          wx.showLoading({
            title: '删除中...'
          })
          
          // 统一使用用户ID，不再使用手机号
          addressApi.deleteAddress(userInfo.id, addressId).then(() => {
            wx.hideLoading()
            wx.showToast({
              title: '删除成功',
              icon: 'success'
            })
            // 返回地址列表页面
            setTimeout(() => {
              wx.navigateBack()
            }, 1500)
          }).catch(error => {
            wx.hideLoading()
            console.error('删除地址失败:', error)
            wx.showToast({
              title: error.message || '删除失败',
              icon: 'none'
            })
          })
        }
      }
    })
  }
})