import api from './axios';

export const getProducts = async (params = {}) => {
  const response = await api.get('/products', { params });
  return response.data;
};

export const getProductBySlug = async (slug) => {
  const response = await api.get(`/products/${slug}`);
  return response.data;
};

export const createProduct = async (productData) => {
  const response = await api.post('/products', productData);
  return response.data;
};

export const updateProduct = async (id, productData) => {
  const response = await api.put(`/products/${id}`, productData);
  return response.data;
};

export const deleteProduct = async (id) => {
  const response = await api.delete(`/products/${id}`);
  return response.data;
};

export const registerStockNotification = async (id, emailData) => {
  const response = await api.post(`/products/${id}/notify`, emailData);
  return response.data;
};

export const getSearchSuggestions = async (query) => {
  const response = await api.get('/products/search/suggestions', { params: { q: query } });
  return response.data;
};
