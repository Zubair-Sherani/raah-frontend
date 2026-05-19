import axios from 'axios';
import { useAuthStore } from '@/store/authStore';

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
});

api.interceptors.request.use((cfg) => {
  const token = useAuthStore.getState().accessToken;
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

let refreshing = false;
let queue: Array<(t: string | null) => void> = [];

api.interceptors.response.use(
  (r) => r,
  async (error) => {
    const original = error.config;

    // Never intercept the refresh endpoint itself — let it fail naturally so
    // Providers' .catch() handles it without triggering a redirect loop.
    const isRefreshRequest = original?.url?.includes('/auth/refresh');
    if (isRefreshRequest) {
      useAuthStore.getState().clearAuth();
      throw error;
    }

    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      if (refreshing) {
        return new Promise((resolve, reject) => {
          queue.push((token) => {
            if (!token) return reject(error);
            original.headers.Authorization = `Bearer ${token}`;
            resolve(api(original));
          });
        });
      }
      refreshing = true;
      try {
        const { data } = await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
          {},
          { withCredentials: true },
        );
        const newToken = data.data?.accessToken ?? data.accessToken;
        useAuthStore.getState().setAccessToken(newToken);
        queue.forEach((cb) => cb(newToken));
        queue = [];
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      } catch (e) {
        useAuthStore.getState().clearAuth();
        queue.forEach((cb) => cb(null));
        queue = [];
        throw e;
      } finally {
        refreshing = false;
      }
    }
    throw error;
  },
);
