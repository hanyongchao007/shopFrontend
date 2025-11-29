/**
 * 分类API
 */
import request from '../utils/request.js';
import config from './config.js';

/**
 * 获取所有分类
 */
const getAllCategories = async () => {
  try {
    const result = await request.get(config.API_ENDPOINTS.CATEGORIES);
    return result.data || [];
  } catch (error) {
    console.error('获取分类失败:', error);
    throw error;
  }
};

/**
 * 根据分类ID获取子分类
 */
const getSubcategoriesByCategory = async (categoryId) => {
  try {
    const result = await request.get(config.API_ENDPOINTS.CATEGORY_SUBCATEGORIES(categoryId));
    return result.data || [];
  } catch (error) {
    console.error('获取子分类失败:', error);
    throw error;
  }
};

/**
 * 根据分类ID获取商品（支持分页）
 */
const getProductsByCategory = async (categoryId, page = 1, size = 10) => {
  try {
    const result = await request.get(config.API_ENDPOINTS.CATEGORY_PRODUCTS(categoryId), {
      page,
      size
    });
    return result || {};
  } catch (error) {
    console.error('根据分类获取商品失败:', error);
    throw error;
  }
};

/**
 * 根据子分类ID获取商品（支持分页）
 */
const getProductsBySubcategory = async (categoryId, subcategoryId, page = 1, size = 10) => {
  try {
    console.log('API调用参数 - 分类ID:', categoryId, '子分类ID:', subcategoryId, '页码:', page, '每页数量:', size);
    const result = await request.get(config.API_ENDPOINTS.SUBCATEGORY_PRODUCTS(categoryId, subcategoryId), {
      page,
      size
    });
    console.log('API返回结果:', result);
    return result || {};
  } catch (error) {
    console.error('根据子分类获取商品失败:', error);
    throw error;
  }
};

/**
 * 搜索分类下的商品
 */
const searchProductsInCategory = async (categoryId, keyword, page = 1, size = 10) => {
  try {
    const result = await request.get(config.API_ENDPOINTS.CATEGORY_PRODUCTS(categoryId), {
      keyword: encodeURIComponent(keyword),
      page,
      size
    });
    return result || {};
  } catch (error) {
    console.error('搜索分类商品失败:', error);
    throw error;
  }
};

module.exports = {
  getAllCategories,
  getSubcategoriesByCategory,
  getProductsByCategory,
  getProductsBySubcategory,
  searchProductsInCategory
};