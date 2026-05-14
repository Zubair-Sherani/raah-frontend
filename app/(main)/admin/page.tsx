'use client';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/axios';
export default function AdminDashboardPage() {
  const { data } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: async () => (await api.get('/admin/dashboard')).data.data,
  });
  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <h1 className="font-display text-3xl mb-6">Admin Dashboard</h1>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}
