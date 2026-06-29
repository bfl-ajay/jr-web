import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (username, email, password) =>
    apiClient.post('/auth/register', { username, email, password }),
  login: (username, password) =>
    apiClient.post('/auth/login', { username, password }),
};

export const reportsAPI = {
  getAll: () => apiClient.get('/reports'),
  getById: (id) => apiClient.get(`/reports/${id}`),
  create: (data) => apiClient.post('/reports', data),
  update: (id, data) => apiClient.put(`/reports/${id}`, data),
  delete: (id) => apiClient.delete(`/reports/${id}`),
};

export const datasourcesAPI = {
  getAll: () => apiClient.get('/datasources'),
  create: (data) => apiClient.post('/datasources', data),
  update: (id, data) => apiClient.put(`/datasources/${id}`, data),
  delete: (id) => apiClient.delete(`/datasources/${id}`),
};

export const schedulesAPI = {
  getAll: () => apiClient.get('/schedules'),
  create: (data) => apiClient.post('/schedules', data),
  update: (id, data) => apiClient.put(`/schedules/${id}`, data),
  delete: (id) => apiClient.delete(`/schedules/${id}`),
};

export const userAPI = {
  getProfile: () => apiClient.get('/users/profile'),
};

export default apiClient;
