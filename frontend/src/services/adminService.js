import api from './api';

export const getAllUsers = () => api.get('/admin/users');
export const updateUserStatus = (userId, status) => api.put(`/admin/users/${userId}/status`, null, { params: { status } });
export const deleteUser = (userId) => api.delete(`/admin/users/${userId}`);
export const getAdminEvents = () => api.get('/admin/events');
export const approveEvent = (eventId, status) => api.put(`/admin/events/${eventId}/approve`, null, { params: { status } });
export const getSystemStats = () => api.get('/admin/stats');
