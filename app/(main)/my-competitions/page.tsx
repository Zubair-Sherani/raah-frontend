'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/axios';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { CompetitionCard } from '@/components/CompetitionCard';
import { Plus, Trophy, UserCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

type Tab = 'created' | 'registered';

export default function MyCompetitionsPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuthStore();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('created');
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) router.replace('/signin?next=/my-competitions');
  }, [authLoading, isAuthenticated, router]);

  const { data: createdData, isLoading: createdLoading } = useQuery({
    queryKey: ['my-competitions-created', user?.id, page],
    queryFn: async () => {
      const res = await api.get('/competitions', { params: { createdById: user!.id, page, limit: 12 } });
      return res.data.data ?? { items: [], total: 0, totalPages: 0 };
    },
    enabled: !!user && tab === 'created',
  });

  const { data: registeredData, isLoading: registeredLoading } = useQuery({
    queryKey: ['my-competitions-registered', user?.id, page],
    queryFn: async () => {
      const res = await api.get(`/users/${user!.username}/registered-competitions`, { params: { page, limit: 12 } });
      return res.data.data ?? { items: [], total: 0, totalPages: 0 };
    },
    enabled: !!user && tab === 'registered',
  });

  if (authLoading || !user) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const activeData = tab === 'created' ? createdData : registeredData;
  const isLoading = tab === 'created' ? createdLoading : registeredLoading;
  const competitions = activeData?.items ?? [];
  const totalPages = activeData?.totalPages ?? 0;

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl">My Competitions</h1>
        {(user.role === 'ORGANIZATION' || user.role === 'ADMIN' || user.role === 'MODERATOR') && (
          <Link
            href="/competitions/new"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition"
          >
            <Plus className="w-4 h-4" /> Create
          </Link>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-muted rounded-xl p-1 w-fit mb-8">
        {([
          { key: 'created', label: 'Created', icon: Trophy },
          { key: 'registered', label: 'Registered', icon: UserCheck },
        ] as { key: Tab; label: string; icon: any }[]).map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => { setTab(key); setPage(1); }}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium capitalize transition ${
              tab === key
                ? 'bg-background text-foreground shadow-sm'
                : 'text-foreground/50 hover:text-foreground'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-2xl bg-muted animate-pulse" style={{ aspectRatio: '4/5' }} />
          ))}
        </div>
      ) : competitions.length === 0 ? (
        <div className="py-20 text-center text-foreground/40">
          {tab === 'created' ? (
            <>
              <Trophy className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>You haven't created any competitions yet.</p>
              {(user.role === 'ORGANIZATION' || user.role === 'ADMIN' || user.role === 'MODERATOR') && (
                <Link href="/competitions/new" className="mt-3 inline-block text-primary text-sm hover:underline">
                  Create your first competition →
                </Link>
              )}
            </>
          ) : (
            <>
              <UserCheck className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>You haven't registered for any competitions yet.</p>
              <Link href="/competitions" className="mt-3 inline-block text-primary text-sm hover:underline">
                Browse competitions →
              </Link>
            </>
          )}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {competitions.map((c: any) => (
            <CompetitionCard key={c.id} competition={c} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-10">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 rounded-lg border border-border disabled:opacity-30 hover:border-primary transition text-sm"
          >
            Previous
          </button>
          <span className="px-4 py-2 text-sm text-foreground/60">{page} / {totalPages}</span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 rounded-lg border border-border disabled:opacity-30 hover:border-primary transition text-sm"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
