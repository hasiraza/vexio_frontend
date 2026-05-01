import axios from 'axios';

const API_URL =
  process.env.REACT_APP_API_URL;
  // ||
  // 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
});

api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const msg =
      err.response?.data?.error ||
      err.message ||
      'An error occurred';

    return Promise.reject(new Error(msg));
  }
);

export const requirementsApi = {
  getAll: (params) => api.get('/requirements', { params }),
  getOne: (id) => api.get(`/requirements/${id}`),
  create: (data) => api.post('/requirements', data),
  update: (id, data) => api.put(`/requirements/${id}`, data),
  delete: (id) => api.delete(`/requirements/${id}`),
};

export const controlsApi = {
  getAll: (params) => api.get('/controls', { params }),
  getOne: (id) => api.get(`/controls/${id}`),
  create: (data) => api.post('/controls', data),
  update: (id, data) => api.put(`/controls/${id}`, data),
  delete: (id) => api.delete(`/controls/${id}`),
};

export const risksApi = {
  getAll: (params) => api.get('/risks', { params }),
  getOne: (id) => api.get(`/risks/${id}`),
  create: (data) => api.post('/risks', data),
  update: (id, data) => api.put(`/risks/${id}`, data),
  delete: (id) => api.delete(`/risks/${id}`),
};

export const documentsApi = {
  getAll: (params) => api.get('/documents', { params }),
  getOne: (id) => api.get(`/documents/${id}`),
  create: (data) => api.post('/documents', data),
  update: (id, data) => api.put(`/documents/${id}`, data),
  delete: (id) => api.delete(`/documents/${id}`),
};

export const reviewsApi = {
  getAll: (params) => api.get('/reviews', { params }),
  getOne: (id) => api.get(`/reviews/${id}`),
  create: (data) => api.post('/reviews', data),
  update: (id, data) => api.put(`/reviews/${id}`, data),
  delete: (id) => api.delete(`/reviews/${id}`),
};

export const issuesApi = {
  getAll: (params) => api.get('/issues', { params }),
  getOne: (id) => api.get(`/issues/${id}`),
  create: (data) => api.post('/issues', data),
  update: (id, data) => api.put(`/issues/${id}`, data),
  delete: (id) => api.delete(`/issues/${id}`),
};

export const dashboardApi = {
  getStats: () => api.get('/dashboard/stats'),
  getComplianceTable: () => api.get('/dashboard/compliance-table'),
};

export const pdfApi = {
  upload: (formData, onProgress) =>
    api.post('/pdf/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (e) =>
        onProgress &&
        onProgress(
          Math.round((e.loaded * 100) / e.total)
        ),
    }),

  saveAnalysis: (data) =>
    api.post('/pdf/save-analysis', data),
};

export default api;