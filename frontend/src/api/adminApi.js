import api from './axiosInstance';

export const getAdminUsers = (params) => api.get('/admin/users', { params });
export const deleteAdminUser = (id, params) => api.delete(`/admin/users/${id}`, { params });
export const updateUserStatus = (id, status) => api.patch(`/admin/users/${id}/status`, { status });
export const getAdminTasks = (params) => api.get('/admin/tasks', { params });
export const deleteAdminTask = (id) => api.delete(`/admin/tasks/${id}`);
export const getActivityLogs = (params) => api.get('/admin/activity', { params });
export const getAnalytics = () => api.get('/admin/analytics');
