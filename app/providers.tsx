'use client';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { api } from '@/lib/axios';

export function Providers({ children }: { children: React.ReactNode }) {
  const { setAuth, setLoading, clearAuth } = useAuthStore();

  useEffect(() => {
    setLoading(true);
    api.post('/auth/refresh')
      .then(({ data }) => {
        const token = data.data?.accessToken ?? data.accessToken;
        if (token) {
          useAuthStore.getState().setAccessToken(token);
          return api.get('/auth/me');
        }
      })
      .then((res) => { if (res) setAuth(res.data.data ?? res.data, useAuthStore.getState().accessToken!); })
      .catch(() => clearAuth())
      .finally(() => setLoading(false));
  }, []);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
