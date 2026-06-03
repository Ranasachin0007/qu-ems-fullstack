import api from './api';

export const getEvents = () => api.get('/events');
export const getEventById = (id) => api.get(`/events/${id}`);
