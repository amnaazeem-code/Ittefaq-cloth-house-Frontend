import api from './axios';

export const placeOrder = async (orderData) => {
  const response = await api.post('/orders', orderData);
  return response.data;
};

export const getMyOrders = async () => {
  const response = await api.get('/orders/myorders');
  return response.data;
};

export const getOrderDetails = async (id) => {
  const response = await api.get(`/orders/${id}`);
  return response.data;
};

export const getAdminOrders = async (params = {}) => {
  const response = await api.get('/orders', { params });
  return response.data;
};

export const confirmOrder = async (id) => {
  const response = await api.put(`/orders/${id}/confirm`);
  return response.data;
};

export const updateOrderStatus = async (id, status) => {
  const response = await api.put(`/orders/${id}/status`, { status });
  return response.data;
};

export const addTrackingNumber = async (id, trackingNumber) => {
  const response = await api.put(`/orders/${id}/tracking`, { trackingNumber });
  return response.data;
};

export const cancelOrder = async (id) => {
  const response = await api.post(`/orders/${id}/cancel`);
  return response.data;
};

export const getInvoiceUrl = (id) => {
  const token = localStorage.getItem('ittefaq_token');
  return `${api.defaults.baseURL}/orders/${id}/invoice?Authorization=Bearer ${token}`;
};
