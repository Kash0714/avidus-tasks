import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5001/api',
  withCredentials: true,
});

// Attach token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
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

// Auth
export const register = (data) => API.post('/auth/register', data);
export const login = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');

// Tasks (own)
export const getMyTasks = (params) => API.get('/tasks', { params });
export const createTask = (data) => API.post('/tasks', data);
export const updateTask = (id, data) => API.put(`/tasks/${id}`, data);
export const deleteTask = (id) => API.delete(`/tasks/${id}`);

// Admin - Users
export const adminGetUsers = (params) => API.get('/admin/users', { params });
export const adminDeleteUser = (id) => API.delete(`/admin/users/${id}`);
export const adminUpdateStatus = (id, status) => API.patch(`/admin/users/${id}/status`, { status });
export const adminUpdateRole = (id, role) => API.patch(`/admin/users/${id}/role`, { role });

// Admin - Tasks
export const adminGetTasks = (params) => API.get('/admin/tasks', { params });
export const adminDeleteTask = (id) => API.delete(`/admin/tasks/${id}`);

// Admin - Analytics
export const getAnalytics = () => API.get('/admin/analytics');

// Activity Logs
export const getActivityLogs = (params) => API.get('/activity', { params });

export default API;
