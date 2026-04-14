import api from './client';

export const getTechnicians = (params = {}) =>
  api.get('/technicians', { params }).then(res => res.data);

export const onboardTechnician = (data) =>
  api.post('/technicians/onboard', data).then(res => res.data);

export const updateTechnician = (id, data) =>
  api.put(`/technicians/${id}`, data).then(res => res.data);
