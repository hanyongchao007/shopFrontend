/**
 * API配置
 */
const API_BASE_URL = 'http://localhost:8080/api';
const AUTH_BASE_URL = `${API_BASE_URL}/auth`;

// 请求超时时间（毫秒）
const REQUEST_TIMEOUT = 10000;

// 请求配置
const REQUEST_CONFIG = {
  timeout: REQUEST_TIMEOUT,
  header: {
    'Content-Type': 'application/json'
  }
};

// API接口地址
const API_ENDPOINTS = {
  // 分类相关接口
  CATEGORIES: `${API_BASE_URL}/categories`,
  CATEGORY_SUBCATEGORIES: (categoryId) => `${API_BASE_URL}/categories/${categoryId}/subcategories`,
  CATEGORY_PRODUCTS: (categoryId) => `${API_BASE_URL}/categories/${categoryId}/products`,
  SUBCATEGORY_PRODUCTS: (categoryId, subcategoryId) => 
    `${API_BASE_URL}/categories/${categoryId}/subcategories/${subcategoryId}/products`,
  
  // 商品相关接口
  PRODUCTS: `${API_BASE_URL}/products`,
  PRODUCT_DETAIL: (productId) => `${API_BASE_URL}/products/${productId}`,
  
  // 搜索相关接口
  SEARCH_PRODUCTS: `${API_BASE_URL}/products?keyword=`,
  
  // 首页相关接口
  RECOMMEND_PRODUCTS: `${API_BASE_URL}/products/recommend`,
  HOT_PRODUCTS: `${API_BASE_URL}/products/hot`,
  
  // 购物车相关接口
  CART: `${API_BASE_URL}/cart`,
  CART_ADD: `${API_BASE_URL}/cart/add`,
  CART_ITEM: (itemId) => `${API_BASE_URL}/cart/${itemId}`,
  CART_CLEAR: `${API_BASE_URL}/cart/clear`,
  CART_BATCH_DELETE: `${API_BASE_URL}/cart/batch`,
  
  // 订单相关接口
  ORDERS: `${API_BASE_URL}/orders`,
  
  // 支付相关接口
  PAY: `${API_BASE_URL}/pay`
};

module.exports = {
  API_BASE_URL,
  AUTH_BASE_URL,
  REQUEST_TIMEOUT,
  REQUEST_CONFIG,
  API_ENDPOINTS
};