// pages/favorites/index.js
Page({
  data: {
    items: []
  },

  onShow() {
    // 这里可以接入后端收藏接口；当前展示占位空态
    // 如果后续有收藏接口，可在此处请求并 setData({ items: list })
    const cached = wx.getStorageSync('favorites') || []
    this.setData({ items: cached })
  },

  remove(e) {
    const id = e.currentTarget.dataset.id
    const list = (this.data.items || []).filter(it => it.id !== id)
    this.setData({ items: list })
    wx.setStorageSync('favorites', list)
    wx.showToast({ title: '已取消收藏', icon: 'none' })
  }
})

