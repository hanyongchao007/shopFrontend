/**
 * 商品API
 */
import request from '../utils/request.js';
import config from './config.js';

/**
 * 获取商品详情
 */
const getProductDetail = async (productId) => {
  try {
    const result = await request.get(config.API_ENDPOINTS.PRODUCT_DETAIL(productId));
    return result;
  } catch (error) {
    console.error('获取商品详情失败:', error);
    throw error;
  }
};

/**
 * 搜索商品
 */
const searchProducts = async (keyword, page = 1, size = 10) => {
  try {
    const result = await request.get(config.API_ENDPOINTS.SEARCH_PRODUCTS + encodeURIComponent(keyword), {
      page,
      size
    });
    return result;
  } catch (error) {
    console.error('搜索商品失败:', error);
    throw error;
  }
};

/**
 * 获取所有商品（支持分页）
 */
const getAllProducts = async (page = 1, size = 10) => {
  try {
    const result = await request.get(config.API_ENDPOINTS.PRODUCTS, {
      page,
      size
    });
    return result;
  } catch (error) {
    console.error('获取商品列表失败:', error);
    throw error;
  }
};

/**
 * 获取精选推荐商品
 */
const getRecommendProducts = async () => {
  try {
    const result = await request.get(config.API_ENDPOINTS.RECOMMEND_PRODUCTS);
    return result.data || [];
  } catch (error) {
    console.error('获取推荐商品失败:', error);
    throw error;
  }
};

/**
 * 获取销量最高商品
 */
const getHotProducts = async () => {
  try {
    const result = await request.get(config.API_ENDPOINTS.HOT_PRODUCTS);
    return result.data || [];
  } catch (error) {
    console.error('获取热销商品失败:', error);
    throw error;
  }
};

module.exports = {
  getProductDetail,
  searchProducts,
  getAllProducts,
  getRecommendProducts,
  getHotProducts
};