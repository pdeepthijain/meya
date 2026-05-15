import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token to every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('meya_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('meya_token');
      localStorage.removeItem('meya_user');
    }
    return Promise.reject(err);
  }
);

// Auth
export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// Chefs
export const chefsAPI = {
  getAll: (params) => api.get('/chefs', { params }),
  getById: (id) => api.get(`/chefs/${id}`),
  getMyProfile: () => api.get('/chefs/me'),
  updateProfile: (data) => api.put('/chefs/me', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

// Menu
export const menuAPI = {
  getByChef: (chefId) => api.get(`/menu/${chefId}`),
  getMyMenu: () => api.get('/menu/mine'),
  addItem: (data) => api.post('/menu', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  updateItem: (id, data) => api.put(`/menu/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  deleteItem: (id) => api.delete(`/menu/${id}`),
};

// Orders
export const ordersAPI = {
  place: (data) => api.post('/orders', data),
  verifyPayment: (data) => api.post('/orders/verify-payment', data),
  getMyOrders: () => api.get('/orders/my'),
  getChefOrders: () => api.get('/orders/chef'),
  updateStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }),
};

// Admin
export const adminAPI = {
  getUsers: () => api.get('/admin/users'),
  getChefs: () => api.get('/admin/chefs'),
  getStats: () => api.get('/admin/stats'),
  getOrders: () => api.get('/orders/all'),
};

export default api;
