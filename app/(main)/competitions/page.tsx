'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/axios';
import Link from 'next/link';
import { CompetitionCard } from '@/components/CompetitionCard';
import { useAuthStore } from '@/store/authStore';
import { Trophy, Plus } from 'lucide-react';

const CATEGORIES = ['ALL', 'DANCE', 'MUSIC', 'ART', 'COMEDY', 'TALENT', 'FASHION', 'SPORTS', 'OTHER'];
const STATUSES = ['ALL', 'ACTIVE', 'VOTING', 'CLOSED'];

export default function CompetitionsPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const [category, setCategory] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['competitions', category, status, page],
    queryFn: async () => {
      const params: Record<string, any> = { page, limit: 12 };
      if (category !== 'ALL') params.category = category;
      if (status !== 'ALL') params.status = status;
      const res = await api.get('/competitions', { params });
      return res.data.data ?? { items: [], total: 0, totalPages: 0 };
    },
  });

  const competitions = data?.items ?? [];
  const totalPages = data?.totalPages ?? 0;

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Trophy className="w-8 h-8 text-primary" />
          <h1 className="font-display text-4xl">Competitions</h1>
        </div>
        {!authLoading && isAuthenticated && (
          <Link
            href="/competitions/new"
            className="btn-primary flex items-center gap-2 text-sm"
          >
            <Plus className="w-4 h-4" />
            Create Competition
          </Link>
        )}
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => { setStatus(s); setPage(1); }}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap border transition ${
              status === s
                ? 'bg-primary text-primary-foreground border-primary'
                : 'border-border hover:border-primary'
            }`}
          >
            {s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {/* Category filter pills */}
      <div className="flex flex-wrap gap-2 mb-8">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => { setCategory(c); setPage(1); }}
            className={`px-3 py-1 rounded-full text-xs font-medium border transition ${
              category === c
                ? 'bg-primary/10 border-primary text-primary'
                : 'border-border hover:border-primary/50 text-foreground/60'
            }`}
          >
            {c === 'ALL' ? 'All Categories' : c.charAt(0) + c.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {isLoading && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 rounded-2xl bg-muted animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && competitions.length === 0 && (
        <div className="py-20 text-center text-foreground/50">
          <Trophy className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No competitions found.</p>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {competitions.map((c: any) => (
          <CompetitionCard key={c.id} competition={c} />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-10">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 rounded-lg border border-border disabled:opacity-30 hover:border-primary transition"
          >
            Previous
          </button>
          <span className="px-4 py-2 text-sm text-foreground/60">
            {page} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 rounded-lg border border-border disabled:opacity-30 hover:border-primary transition"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
