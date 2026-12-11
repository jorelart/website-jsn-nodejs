import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
export const BACKEND_ORIGIN = import.meta.env.VITE_BACKEND_ORIGIN ?? '';

export const resolveAssetUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${BACKEND_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
};

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const activeLanguage = window.location.pathname === '/en' || window.location.pathname.startsWith('/en/')
    ? 'en'
    : 'id';
  config.params = { ...(config.params || {}), lang: activeLanguage };

  const token = localStorage.getItem('jsn_cms_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && window.location.pathname.startsWith('/admin')) {
      localStorage.removeItem('jsn_cms_token');
      localStorage.removeItem('jsn_cms_admin');
      if (window.location.pathname !== '/admin/login') {
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

export const settingsApi = {
  get: () => api.get('/settings'),
  update: (formData) =>
    api.put('/settings', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
};

export const servicesApi = {
  getAll: (includeAll = false) => api.get(`/services${includeAll ? '?all=true' : ''}`),
  create: (payload) => api.post('/services', payload),
  update: (id, payload) => api.put(`/services/${id}`, payload),
  remove: (id) => api.delete(`/services/${id}`)
};

export const articlesApi = {
  getAll: ({ all = false, limit = 0 } = {}) => {
    const params = new URLSearchParams();
    if (all) params.set('all', 'true');
    if (limit) params.set('limit', String(limit));
    const qs = params.toString();
    return api.get(`/articles${qs ? `?${qs}` : ''}`);
  },
  getOne: (identifier) => api.get(`/articles/${identifier}`),
  create: (formData) =>
    api.post('/articles', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  update: (id, formData) =>
    api.put(`/articles/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  remove: (id) => api.delete(`/articles/${id}`)
};

export const reportsApi = {
  getAll: (includeAll = false) => api.get(`/reports${includeAll ? '?all=true' : ''}`),
  create: (formData) =>
    api.post('/reports', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  update: (id, formData) =>
    api.put(`/reports/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  remove: (id) => api.delete(`/reports/${id}`)
};

export const leadsApi = {
  submit: (payload) => api.post('/leads', payload),
  getAll: () => api.get('/leads'),
  updateStatus: (id, status) => api.patch(`/leads/${id}/status`, { status }),
  remove: (id) => api.delete(`/leads/${id}`)
};

export const heroSlidesApi = {
  getAll: (includeAll = false) => api.get(`/hero-slides${includeAll ? '?all=true' : ''}`),
  create: (formData) =>
    api.post('/hero-slides', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  update: (id, formData) =>
    api.put(`/hero-slides/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  remove: (id) => api.delete(`/hero-slides/${id}`)
};

export const coverageApi = {
  getAll: () => api.get('/coverage'),
  create: (payload) => api.post('/coverage', payload),
  update: (id, payload) => api.put(`/coverage/${id}`, payload),
  remove: (id) => api.delete(`/coverage/${id}`)
};

export const partnersApi = {
  getAll: (includeAll = false) => api.get(`/partners${includeAll ? '?all=true' : ''}`),
  create: (formData) =>
    api.post('/partners', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  update: (id, formData) =>
    api.put(`/partners/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  remove: (id) => api.delete(`/partners/${id}`)
};

export const galleryApi = {
  getSection: () => api.get('/gallery/section'),
  updateSection: (payload) => api.put('/gallery/section', payload),
  getItems: (includeInactive = false) => api.get(`/gallery/items${includeInactive ? '?all=true' : ''}`),
  createItem: (formData) =>
    api.post('/gallery/items', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateItem: (id, formData) =>
    api.put(`/gallery/items/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  removeItem: (id) => api.delete(`/gallery/items/${id}`)
};

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials),
  me: () => api.get('/auth/me'),
  dashboard: () => api.get('/auth/dashboard')
};

export default api;
