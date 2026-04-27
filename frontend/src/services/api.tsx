import axios from 'axios';
import toast from 'react-hot-toast';
import type { Customer, BulkImportResult, PagedResponse } from '../types/customer';

const API_BASE = (import.meta.env.VITE_API_URL as string) || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  timeout: 60000, // Increase global timeout to 1 minute
});

// Response interceptor: show toast on errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const msg = error.response?.data?.error || error.message || 'Request failed';
    toast.error(msg);
    return Promise.reject(error);
  }
);

// ─── Customer API ─────────────────────────────────────────────────────────

export const customerApi = {
  getAll: (page: number = 0, size: number = 10, search?: string) => 
    api.get<PagedResponse<Customer>>('/customers', { params: { page, size, search } }),
  getById: (id: number | string) => api.get<Customer>(`/customers/${id}`),
  create: (data: Customer) => api.post<Customer>('/customers', data),
  update: (id: number | string, data: Customer) => api.put<Customer>(`/customers/${id}`, data),
  delete: (id: number | string) => api.delete(`/customers/${id}`),
  bulkImport: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post<BulkImportResult>('/customers/bulk-import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 600000, // 10 minutes for large files
    });
  },
  downloadTemplate: () =>
    api.get('/customers/bulk-template', { 
      responseType: 'blob',
      timeout: 600000 
    }),
};

// ─── Master Data API ──────────────────────────────────────────────────────

export const masterApi = {
  getCountries: () => api.get('/master/countries'),
  getCities: (countryId?: number | string) => 
    api.get(countryId ? `/master/cities/${countryId}` : '/master/cities'),
  getAll: () => api.get('/master/all'),
};

export default api;
