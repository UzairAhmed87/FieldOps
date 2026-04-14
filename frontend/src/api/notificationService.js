import api from './client';

export const getNotifications = () =>
  api.get('/notifications').then(res => res.data);

export const markAsRead = (id) =>
  api.patch(`/notifications/${id}/read`).then(res => res.data);

export const markAllRead = () =>
  api.patch('/notifications/read-all').then(res => res.data);
