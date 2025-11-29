// 产品相关的API接口
const { getAuthHeaders } = require('./auth.js')

// API基础URL
const API_BASE_URL = 'http://localhost:8080';

// 获取产品列表
export const getProducts = async () => {
  try {
    const url = `${API_BASE_URL}/api/products`;
    
    return new Promise((resolve, reject) => {
      wx.request({
        url,
        method: 'GET',
        header: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        success: (res) => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(res.data);
          } else {
            reject(new Error(res.data?.message || '获取产品列表失败'));
          }
        },
        fail: (err) => {
          console.error('网络请求失败:', err);
          reject(new Error('网络连接失败'));
        }
      });
    });
  } catch (error) {
    console.error('获取产品列表API错误:', error);
    throw error;
  }
}

// 创建产品
export const createProduct = async (productData) => {
  try {
    const url = `${API_BASE_URL}/api/products`;
    
    return new Promise((resolve, reject) => {
      wx.request({
        url,
        method: 'POST',
        header: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        data: productData,
        success: (res) => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(res.data);
          } else {
            reject(new Error(res.data?.message || '创建产品失败'));
          }
        },
        fail: (err) => {
          console.error('网络请求失败:', err);
          reject(new Error('网络连接失败'));
        }
      });
    });
  } catch (error) {
    console.error('创建产品API错误:', error);
    throw error;
  }
}

// 更新产品
export const updateProduct = async (productId, productData) => {
  try {
    const url = `${API_BASE_URL}/api/products/${productId}`;
    
    return new Promise((resolve, reject) => {
      wx.request({
        url,
        method: 'PUT',
        header: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        data: productData,
        success: (res) => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(res.data);
          } else {
            reject(new Error(res.data?.message || '更新产品失败'));
          }
        },
        fail: (err) => {
          console.error('网络请求失败:', err);
          reject(new Error('网络连接失败'));
        }
      });
    });
  } catch (error) {
    console.error('更新产品API错误:', error);
    throw error;
  }
}

// 删除产品
export const deleteProduct = async (productId) => {
  try {
    const url = `${API_BASE_URL}/api/products/${productId}`;
    
    return new Promise((resolve, reject) => {
      wx.request({
        url,
        method: 'DELETE',
        header: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        success: (res) => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(res.data);
          } else {
            reject(new Error(res.data?.message || '删除产品失败'));
          }
        },
        fail: (err) => {
          console.error('网络请求失败:', err);
          reject(new Error('网络连接失败'));
        }
      });
    });
  } catch (error) {
    console.error('删除产品API错误:', error);
    throw error;
  }
}