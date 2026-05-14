'use client';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/axios';

export default function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const { data } = useQuery({
    queryKey: ['profile', username],
    queryFn: async () => (await api.get(`/users/${username}`)).data.data,
  });
  if (!data) return <div className="p-10">Loading…</div>;
  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <h1 className="font-display text-3xl">@{data.username}</h1>
      <p className="text-foreground/70 mt-2">{data.bio}</p>
    </div>
  );
}
