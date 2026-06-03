import api from './api';

export const getAvailableEvents = () => api.get('/student/events');
export const registerForEvent = (data) => api.post('/student/register', data);
export const getMyTickets = (userId) => api.get(`/student/my-tickets/${userId}`);
export const getProfile = (userId) => api.get(`/auth/profile/${userId}`); // Optional: depends on backend
