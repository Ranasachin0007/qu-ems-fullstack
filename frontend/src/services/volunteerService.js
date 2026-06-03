import api from './api';

export const getEventAttendees = (eventId) => api.get(`/volunteer/event-attendees/${eventId}`);
export const markAttendance = (data) => api.post('/volunteer/mark-attendance', data);
