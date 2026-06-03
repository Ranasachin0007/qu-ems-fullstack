import api from './api';

export const getPendingApprovals = () => api.get('/teacher/pending-approvals');
export const teacherApprove = (eventId, decision) => api.put(`/teacher/approve/${eventId}`, null, { params: { decision } });
export const getAssignments = (params = {}) => api.get('/teacher/assignments', { params });
export const createAssignment = (data) => api.post('/teacher/assignments', data);
export const updateAssignment = (assignmentId, data) => api.put(`/teacher/assignments/${assignmentId}`, data);
export const deleteAssignment = (assignmentId) => api.delete(`/teacher/assignments/${assignmentId}`);
