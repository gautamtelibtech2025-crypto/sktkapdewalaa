import axios from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token only on client side
if (typeof window !== 'undefined') {
  apiClient.interceptors.request.use((config) => {
    try {
      const stored = localStorage.getItem('skt-auth');
      if (stored) {
        const parsed = JSON.parse(stored);
        const token = parsed?.state?.accessToken;
        if (token) config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {}
    return config;
  });

  // Auto-refresh on 401
  apiClient.interceptors.response.use(
    res => res,
    async error => {
      const original = error.config;
      if (error.response?.status === 401 && !original._retry) {
        original._retry = true;
        try {
          const stored = localStorage.getItem('skt-auth');
          if (stored) {
            const parsed = JSON.parse(stored);
            const { refreshToken, userId } = parsed?.state || {};
            if (refreshToken && userId) {
              const { data } = await axios.post(`${BASE_URL}/auth/refresh`, { userId, refreshToken });
              // Update stored tokens
              parsed.state.accessToken = data.data?.accessToken || data.accessToken;
              parsed.state.refreshToken = data.data?.refreshToken || data.refreshToken;
              localStorage.setItem('skt-auth', JSON.stringify(parsed));
              original.headers.Authorization = `Bearer ${parsed.state.accessToken}`;
              return apiClient(original);
            }
          }
        } catch {
          localStorage.removeItem('skt-auth');
        }
      }
      return Promise.reject(error);
    }
  );
}

export const api = {
  auth: {
    firebaseLogin: (idToken: string) => apiClient.post('/auth/firebase', { idToken }),
    register: (data: any) => apiClient.post('/auth/register', data),
    logout: (refreshToken: string) => apiClient.post('/auth/logout', { refreshToken }),
    me: () => apiClient.get('/auth/me'),
  },
  products: {
    list: (params?: any) => apiClient.get('/products', { params }),
    get: (slug: string) => apiClient.get(`/products/${slug}`),
    getFeatured: () => apiClient.get('/products/featured'),
    getRelated: (id: string) => apiClient.get(`/products/${id}/related`),
    search: (q: string, params?: any) => apiClient.get('/search', { params: { q, ...params } }),
  },
  categories: {
    list: () => apiClient.get('/categories'),
    get: (slug: string) => apiClient.get(`/categories/${slug}`),
  },
  cart: {
    get: () => apiClient.get('/cart'),
    add: (variantId: string, quantity: number) =>
      apiClient.post('/cart/items', { variantId, quantity }),
    update: (itemId: string, quantity: number) =>
      apiClient.patch(`/cart/items/${itemId}`, { quantity }),
    remove: (itemId: string) => apiClient.delete(`/cart/items/${itemId}`),
    clear: () => apiClient.delete('/cart'),
    applyCoupon: (code: string) => apiClient.post('/cart/coupon', { code }),
  },
  orders: {
    create: (data: any) => apiClient.post('/orders', data),
    list: (params?: any) => apiClient.get('/orders', { params }),
    get: (id: string) => apiClient.get(`/orders/${id}`),
    verifyPayment: (data: any) => apiClient.post('/payments/verify', data),
  },
  wishlist: {
    list: () => apiClient.get('/wishlist'),
    add: (productId: string) => apiClient.post('/wishlist', { productId }),
    remove: (productId: string) => apiClient.delete(`/wishlist/${productId}`),
  },
  stores: {
    list: () => apiClient.get('/stores'),
    get: (slug: string) => apiClient.get(`/stores/${slug}`),
    getInventory: (storeSlug: string, productId: string) =>
      apiClient.get(`/stores/${storeSlug}/inventory/${productId}`),
  },
  reviews: {
    create: (productId: string, data: any) => apiClient.post(`/reviews/${productId}`, data),
    list: (productId: string) => apiClient.get(`/reviews/${productId}`),
  },
  banners: {
    list: (position?: string) => apiClient.get('/banners', { params: { position } }),
  },
  user: {
    getProfile: () => apiClient.get('/users/me'),
    updateProfile: (data: any) => apiClient.patch('/users/me', data),
    getAddresses: () => apiClient.get('/users/me/addresses'),
    addAddress: (data: any) => apiClient.post('/users/me/addresses', data),
    updateAddress: (id: string, data: any) =>
      apiClient.patch(`/users/me/addresses/${id}`, data),
    deleteAddress: (id: string) => apiClient.delete(`/users/me/addresses/${id}`),
    getNotifications: () => apiClient.get('/notifications'),
    markNotificationRead: (id: string) => apiClient.patch(`/notifications/${id}/read`),
  },
  coupons: {
    validate: (code: string, subtotal: number) =>
      apiClient.post('/coupons/validate', { code, subtotal }),
  },
};
