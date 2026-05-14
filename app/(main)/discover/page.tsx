'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/axios';

export default function DiscoverPage() {
  const [q, setQ] = useState('');
  const { data } = useQuery({
    queryKey: ['discover', q],
    queryFn: async () => (await api.get('/discover/search', { params: { q } })).data.data,
    enabled: q.length > 1,
  });
  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <h1 className="font-display text-3xl mb-6">Discover</h1>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search users, competitions, hashtags…" className="input" />
      <pre className="mt-6 text-sm opacity-70">{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}
