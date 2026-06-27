import api from './axios';

export const getReviews = async (productId) => {
  const response = await api.get(`/products/${productId}/reviews`);
  return response.data;
};

export const addReview = async (productId, reviewData) => {
  const response = await api.post(`/products/${productId}/reviews`, reviewData);
  return response.data;
};

export const getAllReviewsAdmin = async () => {
  const response = await api.get('/reviews/all');
  return response.data;
};

export const approveReviewAdmin = async (id) => {
  const response = await api.put(`/reviews/${id}/approve`);
  return response.data;
};

export const deleteReviewAdmin = async (id) => {
  const response = await api.delete(`/reviews/${id}`);
  return response.data;
};
