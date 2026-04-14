import api from './client';

export const login = (email, password) =>
  api.post('/auth/login', { email, password }).then(res => res.data);

export const register = (userData) =>
  api.post('/auth/register', userData).then(res => res.data);

export const refreshToken = (token) =>
  api.post('/auth/refresh', { refreshToken: token }).then(res => res.data);
