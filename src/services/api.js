import axios from 'axios';
import { getToken, clearToken } from '../utils/auth';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

// Attach JWT to every outgoing request.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-logout on 401 (expired/invalid token).
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      clearToken();
      window.location.href = '/login?sessionExpired=1';
    }
    return Promise.reject(error);
  }
);

export default api;
