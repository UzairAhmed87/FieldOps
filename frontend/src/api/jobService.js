import api from './client';

export const getJobs = (params = {}) =>
  api.get('/jobs', { params }).then(res => res.data);

export const getJobById = (id) =>
  api.get(`/jobs/${id}`).then(res => res.data);

export const createJob = (jobData) =>
  api.post('/jobs', jobData).then(res => res.data);

export const assignJob = (jobId, data) =>
  api.patch(`/jobs/${jobId}/assign`, data).then(res => res.data);

export const updateJobStatus = (jobId, data) =>
  api.patch(`/jobs/${jobId}/status`, data).then(res => res.data);

export const resendStartCode = (jobId) =>
  api.post(`/jobs/${jobId}/resend-start-code`).then(res => res.data);
