import api from './axios';

export const getDashboardStats = async () => {
  const response = await api.get('/admin/dashboard');
  return response.data;
};

export const getCustomersList = async () => {
  const response = await api.get('/admin/customers');
  return response.data;
};

export const toggleBlockCustomer = async (id) => {
  const response = await api.put(`/admin/customers/${id}/block`);
  return response.data;
};

export const getSalesReport = async (params = {}) => {
  const response = await api.get('/admin/reports/sales', { params });
  return response.data;
};

export const getBanners = async () => {
  const response = await api.get('/admin/banners');
  return response.data;
};

export const createBanner = async (bannerData) => {
  const response = await api.post('/admin/banners', bannerData);
  return response.data;
};

export const deleteBanner = async (id) => {
  const response = await api.delete(`/admin/banners/${id}`);
  return response.data;
};
