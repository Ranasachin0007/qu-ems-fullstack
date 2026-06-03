import api from './api';

export const login = (data) => api.post('/auth/login', data);
export const signup = (data) => api.post('/auth/signup', data);
export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  return api.post('/auth/logout');
};
export const forgotPassword = (data) => api.post('/auth/forgot-password', data);
export const updatePassword = (data) => api.post('/auth/update-password', data);
