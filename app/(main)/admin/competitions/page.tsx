'use client';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/axios';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import {
  CheckCircle2, XCircle, Clock, FileImage, UserCheck,
  ExternalLink, AlertCircle,
} from 'lucide-react';

function RejectModal({
  competitionTitle,
  onConfirm,
  onCancel,
}: {
  competitionTitle: string;
  onConfirm: (reason: string) => Promise<void>;
  onCancel: () => void;
}) {
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) { setError('Please provide a rejection reason.'); return; }
    setLoading(true);
    setError(null);
    try {
      await onConfirm(reason.trim());
    } catch {
      setError('Failed to reject. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-border bg-card p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-red-500/10 flex items-center justify-center shrink-0">
            <XCircle className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <h2 className="font-display text-lg leading-tight">Reject Competition</h2>
            <p className="text-xs text-foreground/50 mt-0.5 line-clamp-1">{competitionTitle}</p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">
            Rejection reason <span className="text-red-400">*</span>
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain why this competition is being rejected…"
            rows={4}
            className="input w-full resize-none"
            required
          />
        </div>

        {error && (
          <p className="text-red-400 text-sm flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          </p>
        )}

        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-4 py-2 rounded-xl border border-border text-sm font-medium hover:border-foreground/30 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 px-4 py-2 rounded-xl bg-red-500 text-white text-sm font-medium hover:bg-red-600 disabled:opacity-50 transition"
          >
            {loading ? 'Rejecting…' : 'Reject'}
          </button>
        </div>
      </form>
    </div>
  );
}

function CompetitionReviewCard({
  c,
  onApprove,
  onReject,
}: {
  c: any;
  onApprove: (id: string) => Promise<void>;
  onReject: (id: string) => void;
}) {
  const [approving, setApproving] = useState(false);

  const handleApprove = async () => {
    setApproving(true);
    try { await onApprove(c.id); }
    finally { setApproving(false); }
  };

  return (
    <div className="rounded-2xl border border-yellow-500/30 bg-card overflow-hidden">
      {/* Banner */}
      <div className="relative bg-muted overflow-hidden" style={{ aspectRatio: '16/6' }}>
        {c.bannerUrl ? (
          <img src={c.bannerUrl} alt={c.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-foreground/15">
            <FileImage className="w-10 h-10" />
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 bg-yellow-900/80 px-4 py-2 flex items-center gap-2">
          <Clock className="w-3 h-3 text-yellow-400 shrink-0" />
          <span className="text-[10px] font-semibold text-yellow-300 uppercase tracking-wide">Pending Approval</span>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 space-y-3">
        <div>
          <h3 className="font-display text-lg leading-snug">{c.title}</h3>
          <p className="text-sm text-foreground/50 mt-0.5">
            by{' '}
            <Link href={`/profile/${c.createdBy?.username}`} className="hover:text-foreground transition">
              {c.createdBy?.orgName ?? c.createdBy?.displayName ?? c.createdBy?.username}
            </Link>
            {' '}· {c.category}
          </p>
        </div>

        {c.description && (
          <p className="text-sm text-foreground/60 line-clamp-2">{c.description}</p>
        )}

        <div className="flex flex-wrap gap-4 text-xs text-foreground/50">
          <span className="flex items-center gap-1">
            <UserCheck className="w-3 h-3" /> {c.registrationCount ?? 0} registered
          </span>
          <span className="flex items-center gap-1">
            <FileImage className="w-3 h-3" /> {c.submissionCount ?? 0} entries
          </span>
          {c.startDate && (
            <span>
              {new Date(c.startDate).toLocaleDateString()} → {c.endDate ? new Date(c.endDate).toLocaleDateString() : '—'}
            </span>
          )}
          {c.prize && (
            <span className="text-primary font-medium">{c.prize}</span>
          )}
        </div>

        <div className="flex items-center gap-3 pt-1">
          <Link
            href={`/competitions/${c.id}`}
            target="_blank"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs hover:border-foreground/30 transition"
          >
            <ExternalLink className="w-3 h-3" /> Preview
          </Link>
          <div className="flex gap-2 ml-auto">
            <button
              onClick={() => onReject(c.id)}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg border border-red-500/40 text-red-400 text-sm hover:bg-red-500/10 transition"
            >
              <XCircle className="w-4 h-4" /> Reject
            </button>
            <button
              onClick={handleApprove}
              disabled={approving}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-green-500/10 border border-green-500/40 text-green-400 text-sm hover:bg-green-500/20 disabled:opacity-50 transition"
            >
              <CheckCircle2 className="w-4 h-4" /> {approving ? 'Approving…' : 'Approve'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminCompetitionsPage() {
  const { user, isLoading: authLoading } = useAuthStore();
  const router = useRouter();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [rejectTarget, setRejectTarget] = useState<{ id: string; title: string } | null>(null);

  useEffect(() => {
    if (!authLoading && user && user.role !== 'ADMIN' && user.role !== 'MODERATOR') {
      router.replace('/');
    }
  }, [authLoading, user, router]);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'competitions', 'pending', page],
    queryFn: async () => (await api.get('/admin/competitions/pending', { params: { page, limit: 12 } })).data.data,
    enabled: !!user && (user.role === 'ADMIN' || user.role === 'MODERATOR'),
  });

  const competitions = data?.items ?? [];
  const totalPages = data?.totalPages ?? 0;
  const total = data?.total ?? 0;

  const handleApprove = async (id: string) => {
    await api.post(`/admin/competitions/${id}/approve`);
    qc.invalidateQueries({ queryKey: ['admin', 'competitions', 'pending'] });
  };

  const handleReject = async (reason: string) => {
    if (!rejectTarget) return;
    await api.post(`/admin/competitions/${rejectTarget.id}/reject`, { reason });
    qc.invalidateQueries({ queryKey: ['admin', 'competitions', 'pending'] });
    setRejectTarget(null);
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="h-8 w-48 rounded bg-muted animate-pulse mb-8" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl bg-muted animate-pulse" style={{ aspectRatio: '4/3' }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl">Pending Approvals</h1>
          {total > 0 && (
            <p className="text-sm text-foreground/50 mt-1">
              {total} competition{total !== 1 ? 's' : ''} awaiting review
            </p>
          )}
        </div>
        <Link
          href="/admin"
          className="text-sm text-foreground/50 hover:text-foreground transition"
        >
          ← Dashboard
        </Link>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl bg-muted animate-pulse" style={{ aspectRatio: '4/3' }} />
          ))}
        </div>
      ) : competitions.length === 0 ? (
        <div className="py-24 text-center">
          <CheckCircle2 className="w-12 h-12 text-green-400/40 mx-auto mb-4" />
          <p className="text-lg text-foreground/40">All caught up — no pending competitions.</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {competitions.map((c: any) => (
            <CompetitionReviewCard
              key={c.id}
              c={c}
              onApprove={handleApprove}
              onReject={(id) => setRejectTarget({ id, title: c.title })}
            />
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

      {/* Reject modal */}
      {rejectTarget && (
        <RejectModal
          competitionTitle={rejectTarget.title}
          onConfirm={handleReject}
          onCancel={() => setRejectTarget(null)}
        />
      )}
    </div>
  );
}
