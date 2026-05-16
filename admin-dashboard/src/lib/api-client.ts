import axios from 'axios';

function normalizeBaseUrl(url: string) {
  const trimmed = url.replace(/\/+$/, '');
  return trimmed.replace(/\/v1$/, '');
}

const BASE_URL = `${normalizeBaseUrl(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api')}/v1`;

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

if (typeof window !== 'undefined') {
  apiClient.interceptors.request.use((config) => {
    try {
      const stored = localStorage.getItem('skt-admin-auth');
      if (stored) {
        const parsed = JSON.parse(stored);
        const token = parsed?.state?.accessToken;
        if (token) config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {}
    return config;
  });

  apiClient.interceptors.response.use(
    res => res,
    async error => {
      const original = error.config;
      if (error.response?.status === 401 && !original._retry) {
        original._retry = true;
        try {
          const stored = localStorage.getItem('skt-admin-auth');
          if (stored) {
            const parsed = JSON.parse(stored);
            const { refreshToken, userId } = parsed?.state || {};
            if (refreshToken && userId) {
              const { data } = await axios.post(`${BASE_URL}/auth/refresh`, { userId, refreshToken });
              parsed.state.accessToken = data.data?.accessToken || data.accessToken;
              parsed.state.refreshToken = data.data?.refreshToken || data.refreshToken;
              localStorage.setItem('skt-admin-auth', JSON.stringify(parsed));
              original.headers.Authorization = `Bearer ${parsed.state.accessToken}`;
              return apiClient(original);
            }
          }
        } catch {
          localStorage.removeItem('skt-admin-auth');
        }
      }
      return Promise.reject(error);
    }
  );
}

export const api = {
  analytics: {
    getDashboard: () => apiClient.get('/analytics/dashboard'),
    getRevenue: (period: string = 'daily', days: number = 30) =>
      apiClient.get('/analytics/revenue', { params: { period, days } }),
    getTopProducts: (limit: number = 10) =>
      apiClient.get('/analytics/top-products', { params: { limit } }),
    getStorePerformance: () => apiClient.get('/analytics/stores'),
    getOrderStatus: () => apiClient.get('/analytics/orders/status'),
    getRecentOrders: (limit: number = 10) =>
      apiClient.get('/analytics/orders/recent', { params: { limit } }),
  },
  products: {
    list: (params?: any) => apiClient.get('/products', { params }),
    get: (id: string) => apiClient.get(`/products/${id}`),
    create: (data: any) => apiClient.post('/products', data),
    update: (id: string, data: any) => apiClient.patch(`/products/${id}`, data),
    delete: (id: string) => apiClient.delete(`/products/${id}`),
  },
  categories: {
    list: () => apiClient.get('/categories'),
    get: (id: string) => apiClient.get(`/categories/${id}`),
    create: (data: any) => apiClient.post('/categories', data),
    update: (id: string, data: any) => apiClient.patch(`/categories/${id}`, data),
    delete: (id: string) => apiClient.delete(`/categories/${id}`),
  },
  orders: {
    list: (params?: any) => apiClient.get('/orders', { params }),
    get: (id: string) => apiClient.get(`/orders/${id}`),
    update: (id: string, data: any) => apiClient.patch(`/orders/${id}`, data),
  },
  inventory: {
    list: (params?: any) => apiClient.get('/inventory', { params }),
    update: (id: string, data: any) => apiClient.patch(`/inventory/${id}`, data),
    getLowStock: () => apiClient.get('/inventory/low-stock'),
  },
  users: {
    list: (params?: any) => apiClient.get('/users', { params }),
    get: (id: string) => apiClient.get(`/users/${id}`),
    update: (id: string, data: any) => apiClient.patch(`/users/${id}`, data),
  },
  stores: {
    list: () => apiClient.get('/stores'),
    get: (id: string) => apiClient.get(`/stores/${id}`),
    create: (data: any) => apiClient.post('/stores', data),
    update: (id: string, data: any) => apiClient.patch(`/stores/${id}`, data),
  },
  coupons: {
    list: (params?: any) => apiClient.get('/coupons', { params }),
    create: (data: any) => apiClient.post('/coupons', data),
    update: (id: string, data: any) => apiClient.patch(`/coupons/${id}`, data),
    delete: (id: string) => apiClient.delete(`/coupons/${id}`),
  },
  banners: {
    list: () => apiClient.get('/banners'),
    create: (data: any) => apiClient.post('/banners', data),
    update: (id: string, data: any) => apiClient.patch(`/banners/${id}`, data),
    delete: (id: string) => apiClient.delete(`/banners/${id}`),
  },
};
