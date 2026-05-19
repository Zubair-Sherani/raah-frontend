'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/axios';
import Link from 'next/link';
import { CompetitionCard } from '@/components/CompetitionCard';
import { useAuthStore } from '@/store/authStore';
import { Plus, ChevronDown } from 'lucide-react';

const CATEGORIES = ['DANCE', 'MUSIC', 'ART', 'COMEDY', 'TALENT', 'FASHION', 'SPORTS', 'OTHER'];
const FORMATS = ['VIDEO', 'IMAGE', 'AUDIO', 'MIXED'];
const STATUSES = ['ACTIVE', 'DRAFT', 'VOTING', 'CLOSED'];

function FilterDropdown({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const isActive = value !== '';

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1.5 px-4 py-2 rounded-xl border text-sm font-medium transition whitespace-nowrap ${
          isActive
            ? 'border-primary bg-primary/10 text-primary'
            : 'border-border hover:border-foreground/30 text-foreground/70'
        }`}
      >
        {isActive ? value.charAt(0) + value.slice(1).toLowerCase() : label}
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute top-full mt-1.5 left-0 z-20 border border-border rounded-xl shadow-xl min-w-[140px] py-1 overflow-hidden" style={{ backgroundColor: 'hsl(var(--card))', boxShadow: '0 8px 32px rgba(0,0,0,0.35)' }}>
            {value !== '' && (
              <button
                onClick={() => { onChange(''); setOpen(false); }}
                className="w-full text-left px-4 py-2 text-sm text-foreground/50 hover:bg-white/10 transition"
              >
                All
              </button>
            )}
            {options.map((opt) => (
              <button
                key={opt}
                onClick={() => { onChange(opt); setOpen(false); }}
                className={`w-full text-left px-4 py-2 text-sm transition hover:bg-white/10 ${
                  value === opt ? 'text-primary font-medium' : 'text-foreground/80'
                }`}
              >
                {opt.charAt(0) + opt.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function CompetitionsPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuthStore();
  const [category, setCategory] = useState('');
  const [format, setFormat] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const resetPage = () => setPage(1);

  const { data, isLoading } = useQuery({
    queryKey: ['competitions', category, format, status, page],
    queryFn: async () => {
      const params: Record<string, any> = { page, limit: 12 };
      if (category) params.category = category;
      if (format) params.submissionFormat = format;
      if (status) params.status = status;
      const res = await api.get('/competitions', { params });
      return res.data.data ?? { items: [], total: 0, totalPages: 0 };
    },
  });

  const competitions = data?.items ?? [];
  const totalPages = data?.totalPages ?? 0;
  const hasFilters = category !== '' || format !== '' || status !== '';

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-2 mb-8">
        {/* All pill */}
        <button
          onClick={() => { setCategory(''); setFormat(''); setStatus(''); resetPage(); }}
          className={`px-4 py-2 rounded-xl border text-sm font-medium transition ${
            !hasFilters
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border text-foreground/60 hover:border-foreground/30'
          }`}
        >
          All
        </button>

        <FilterDropdown
          label="Industry"
          value={category}
          options={CATEGORIES}
          onChange={(v) => { setCategory(v); resetPage(); }}
        />
        <FilterDropdown
          label="Type"
          value={format}
          options={FORMATS}
          onChange={(v) => { setFormat(v); resetPage(); }}
        />
        <FilterDropdown
          label="Status"
          value={status}
          options={STATUSES}
          onChange={(v) => { setStatus(v); resetPage(); }}
        />

        {/* Create button — org and admin only */}
        {!authLoading && (user?.role === 'ORGANIZATION' || user?.role === 'ADMIN' || user?.role === 'MODERATOR') && (
          <Link
            href="/competitions/new"
            className="ml-auto flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition"
          >
            <Plus className="w-4 h-4" />
            Create
          </Link>
        )}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-2xl bg-muted animate-pulse" style={{ aspectRatio: '4/5' }} />
          ))}
        </div>
      ) : competitions.length === 0 ? (
        <div className="py-24 text-center text-foreground/40">
          <p className="text-lg">No competitions found.</p>
          {hasFilters && (
            <button
              onClick={() => { setCategory(''); setFormat(''); setStatus(''); }}
              className="mt-3 text-sm text-primary hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {competitions.map((c: any) => (
            <CompetitionCard key={c.id} competition={c} />
          ))}
        </div>
      )}

      {/* Pagination */}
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
