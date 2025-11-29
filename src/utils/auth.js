// 认证相关的工具函数

// 检查是否已登录
export const checkLoginStatus = () => {
  const token = wx.getStorageSync('token')
  return !!token
}

// 保存登录信息
export const saveLoginInfo = (token, userInfo) => {
  wx.setStorageSync('token', token)
  wx.setStorageSync('userInfo', userInfo)
}

// 清除登录信息
export const clearLoginInfo = () => {
  wx.removeStorageSync('token')
  wx.removeStorageSync('userInfo')
}

// 获取认证头信息
export const getAuthHeaders = () => {
  const token = wx.getStorageSync('token')
  return token ? { 'Authorization': `Bearer ${token}` } : {}
}

// 验证手机号格式
export const validatePhoneNumber = (phone) => {
  const phoneRegex = /^1[3-9]\d{9}$/
  return phoneRegex.test(phone)
}

// 验证验证码格式
export const validateVerificationCode = (code) => {
  return code && code.length === 6 && /^\d+$/.test(code)
}

// 显示错误消息
export const showErrorMessage = (message) => {
  wx.showToast({
    title: message,
    icon: 'none',
    duration: 2000
  })
}

// 显示成功消息
export const showSuccessMessage = (message) => {
  wx.showToast({
    title: message,
    icon: 'success',
    duration: 1500
  })
}