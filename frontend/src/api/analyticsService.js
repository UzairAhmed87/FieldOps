import api from './client';

export const getAdminAnalytics = () =>
  api.get('/analytics').then(res => res.data);

export const getTechnicianAnalytics = () =>
  api.get('/analytics/technician').then(res => res.data);

export const getClientAnalytics = () =>
  api.get('/analytics/client').then(res => res.data);
