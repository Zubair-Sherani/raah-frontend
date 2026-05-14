'use client';
import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/axios';
import { useAuthStore } from '@/store/authStore';
import { getSocket } from '@/lib/socket';

export function PollWidget({ pollId, initialPoll }: { pollId: string; initialPoll?: any }) {
  const qc = useQueryClient();
  const token = useAuthStore((s) => s.accessToken);
  const { isAuthenticated } = useAuthStore();
  const { data: poll } = useQuery({
    queryKey: ['poll', pollId],
    queryFn: async () => (await api.get(`/polls/${pollId}`)).data.data,
    initialData: initialPoll,
  });

  useEffect(() => {
    if (!token) return;
    const sock = getSocket(token);
    const handler = (p: any) => {
      if (p.pollId === pollId) qc.setQueryData(['poll', pollId], (old: any) => ({ ...old, ...p }));
    };
    sock.on('poll:updated', handler);
    return () => { sock.off('poll:updated', handler); };
  }, [token, pollId]);

  const vote = async (optionId: string) => {
    if (!isAuthenticated) return;
    try {
      await api.post(`/polls/${pollId}/vote`, { optionId });
      qc.invalidateQueries({ queryKey: ['poll', pollId] });
    } catch {
      // already voted or closed
    }
  };

  if (!poll) return null;
  return (
    <div className="rounded-2xl border border-border bg-muted p-5">
      <h3 className="font-display text-lg mb-4">{poll.question}</h3>
      <ul className="space-y-2">
        {poll.options?.map((o: any) => {
          const pct = poll.totalVotes ? Math.round((o.voteCount / poll.totalVotes) * 100) : 0;
          return (
            <li key={o.id} onClick={() => vote(o.id)} className="cursor-pointer relative h-10 rounded-lg overflow-hidden bg-background border border-border">
              <div className="absolute inset-y-0 left-0 bg-primary/30" style={{ width: `${pct}%` }} />
              <div className="relative flex items-center justify-between h-full px-3 text-sm">
                <span>{o.label}</span><span>{pct}%</span>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-foreground/60 mt-3">{poll.totalVotes ?? 0} votes</p>
    </div>
  );
}
