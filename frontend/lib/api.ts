import axios from 'axios';
import type { Catalog, CatalogItem, CatalogType, Dashboard, Product, ProductInput, User } from './types';
export const api = axios.create({ baseURL: '/api', timeout: 12000 });
api.interceptors.request.use(config => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('atelier-token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
api.interceptors.response.use(res => res, error => {
  if (typeof window !== 'undefined' && error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
    localStorage.removeItem('atelier-token');
    if (window.location.pathname !== '/login') window.location.replace('/login');
  }
  return Promise.reject(error);
});
export const messageOf = (error: unknown) => axios.isAxiosError(error) ? error.response?.data?.message || 'Сервер недоступен. Проверьте запуск backend.' : error instanceof Error ? error.message : 'Произошла ошибка';
export const service = {
  login: async (email: string, password: string) => (await api.post<{token:string;user:User}>('/auth/login', {email,password})).data,
  me: async () => (await api.get<User>('/auth/me')).data,
  logout: async () => { await api.post('/auth/logout'); },
  dashboard: async () => (await api.get<Dashboard>('/dashboard')).data,
  products: async () => (await api.get<Product[]>('/products')).data,
  createProduct: async (data: ProductInput) => (await api.post<Product>('/products', data)).data,
  updateProduct: async (id: string, data: ProductInput) => (await api.put<Product>(`/products/${id}`,data)).data,
  deleteProduct: async (id: string) => { await api.delete(`/products/${id}`); },
  catalog: async () => (await api.get<Catalog>('/catalog')).data,
  createCatalog: async (type: CatalogType, data: Omit<CatalogItem,'id'>) => (await api.post<CatalogItem>(`/catalog/${type}`, data)).data,
  updateCatalog: async (type: CatalogType, id: string, data: Omit<CatalogItem,'id'>) => (await api.put<CatalogItem>(`/catalog/${type}/${id}`, data)).data,
  deleteCatalog: async (type: CatalogType, id: string) => { await api.delete(`/catalog/${type}/${id}`); },
  inventory: async () => (await api.get<Product[]>('/inventory')).data,
  updateStock: async (productId: string, variantId: string, stock: number) => (await api.patch<Product>(`/inventory/${productId}/${variantId}`, {stock})).data,
};
