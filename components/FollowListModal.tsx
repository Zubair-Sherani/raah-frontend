'use client';
import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { api } from '@/lib/axios';
import { useAuthStore } from '@/store/authStore';
import { X, UserPlus, UserMinus, Users } from 'lucide-react';

type Tab = 'followers' | 'following';

interface Props {
  username: string;
  initialTab: Tab;
  onClose: () => void;
}

export function FollowListModal({ username, initialTab, onClose }: Props) {
  const { user: me, isAuthenticated } = useAuthStore();
  const qc = useQueryClient();
  const [tab, setTab] = useState<Tab>(initialTab);
  const [page, setPage] = useState(1);
  // Track follow state changes locally so the button reacts without refetching
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  const [loadingIds, setLoadingIds] = useState<Set<string>>(new Set());

  // Reset page when switching tabs
  useEffect(() => { setPage(1); setOverrides({}); }, [tab]);

  const { data, isLoading } = useQuery({
    queryKey: ['follow-list', username, tab, page],
    queryFn: async () =>
      (await api.get(`/users/${username}/${tab}`, { params: { page, limit: 20 } })).data.data,
  });

  const handleFollowToggle = async (userId: string, currentlyFollowing: boolean) => {
    if (!isAuthenticated) return;
    setLoadingIds((s) => new Set(s).add(userId));
    try {
      if (currentlyFollowing) {
        await api.delete(`/users/${userId}/follow`);
        setOverrides((o) => ({ ...o, [userId]: false }));
      } else {
        await api.post(`/users/${userId}/follow`);
        setOverrides((o) => ({ ...o, [userId]: true }));
      }
      // Refresh the profile header counts
      qc.invalidateQueries({ queryKey: ['profile', username] });
    } catch {
      // ignore
    } finally {
      setLoadingIds((s) => { const n = new Set(s); n.delete(userId); return n; });
    }
  };

  const items: any[] = data?.items ?? [];
  const totalPages: number = data?.totalPages ?? 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-card border border-border rounded-2xl w-full max-w-md flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-4 shrink-0">
          <div className="flex gap-1 bg-muted rounded-xl p-1">
            {(['followers', 'following'] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition ${
                  tab === t ? 'bg-background text-foreground shadow-sm' : 'text-foreground/50 hover:text-foreground'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List */}
        <div className="overflow-y-auto flex-1 px-3 pb-3">
          {isLoading ? (
            <div className="space-y-3 p-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 p-2">
                  <div className="w-10 h-10 rounded-full bg-muted animate-pulse shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 w-28 bg-muted rounded animate-pulse" />
                    <div className="h-3 w-20 bg-muted rounded animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="py-12 text-center text-foreground/40">
              <Users className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">
                {tab === 'followers' ? 'No followers yet.' : 'Not following anyone yet.'}
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {items.map((u: any) => {
                const isFollowing = overrides[u.id] ?? u.isFollowing;
                const isSelf = me?.id === u.id;
                const loading = loadingIds.has(u.id);

                return (
                  <div key={u.id} className="flex items-center gap-3 px-2 py-2.5 rounded-xl hover:bg-muted/50 transition">
                    <Link href={`/profile/${u.username}`} onClick={onClose} className="shrink-0">
                      {u.avatarUrl ? (
                        <img src={u.avatarUrl} alt={u.username} className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-sm font-semibold text-primary">
                          {u.username?.[0]?.toUpperCase()}
                        </div>
                      )}
                    </Link>

                    <div className="flex-1 min-w-0">
                      <Link href={`/profile/${u.username}`} onClick={onClose}>
                        <p className="text-sm font-medium truncate hover:text-primary transition">
                          {u.displayName ?? u.username}
                        </p>
                      </Link>
                      <p className="text-xs text-foreground/50">@{u.username}</p>
                    </div>

                    {isAuthenticated && !isSelf && (
                      <button
                        onClick={() => handleFollowToggle(u.id, isFollowing)}
                        disabled={loading}
                        className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition disabled:opacity-50 ${
                          isFollowing
                            ? 'border-border text-foreground/60 hover:border-red-500/50 hover:text-red-400'
                            : 'border-primary text-primary hover:bg-primary/10'
                        }`}
                      >
                        {isFollowing ? (
                          <><UserMinus className="w-3.5 h-3.5" /> Unfollow</>
                        ) : (
                          <><UserPlus className="w-3.5 h-3.5" /> Follow</>
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 px-5 py-3 border-t border-border shrink-0">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 rounded-lg border border-border text-sm disabled:opacity-30 hover:border-primary transition"
            >
              Previous
            </button>
            <span className="text-sm text-foreground/50">{page} / {totalPages}</span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1.5 rounded-lg border border-border text-sm disabled:opacity-30 hover:border-primary transition"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
