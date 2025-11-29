// pages/user/edit.js
const userApi = require('../../src/api/user.js')

Page({
  data: {
    form: {
      id: null,
      avatarUrl: '',
      nickname: '',
      gender: 0
    },
    saving: false
  },

  onLoad() {
    const userInfo = wx.getStorageSync('userInfo')
    if (!userInfo || !userInfo.id) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      setTimeout(() => wx.reLaunch({ url: '/pages/login/index' }), 800)
      return
    }
    // 预填表单
    this.setData({
      'form.id': userInfo.id,
      'form.avatarUrl': userInfo.avatarUrl || '',
      'form.nickname': userInfo.nickname || userInfo.phone || '',
      'form.gender': typeof userInfo.gender === 'number' ? userInfo.gender : 0
    })
  },

  onAvatarChange(e) {
    this.setData({ 'form.avatarUrl': e.detail.value })
  },
  onNicknameChange(e) {
    this.setData({ 'form.nickname': e.detail.value })
  },
  onGenderChange(e) {
    this.setData({ 'form.gender': parseInt(e.detail.value, 10) })
  },

  async save() {
    const { form } = this.data
    if (!form.nickname || form.nickname.trim().length === 0) {
      wx.showToast({ title: '请输入昵称', icon: 'none' })
      return
    }
    this.setData({ saving: true })
    try {
      await userApi.updateUserInfo({ id: form.id, nickname: form.nickname.trim(), avatarUrl: form.avatarUrl, gender: form.gender })
      // 更新成功后重新拉取用户信息并写入本地
      const fresh = await userApi.getUserInfo(form.id)
      if (fresh) {
        const merged = { ...wx.getStorageSync('userInfo'), ...fresh }
        wx.setStorageSync('userInfo', merged)
      }
      wx.showToast({ title: '已保存', icon: 'success' })
      setTimeout(() => wx.navigateBack(), 600)
    } catch (e) {
      console.error('保存失败:', e)
      wx.showToast({ title: e.message || '保存失败', icon: 'none' })
    } finally {
      this.setData({ saving: false })
    }
  }
})

