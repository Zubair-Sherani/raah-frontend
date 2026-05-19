'use client';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/axios';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { CountdownTimer } from '@/components/CountdownTimer';
import { PollWidget } from '@/components/PollWidget';
import { SubmissionCard } from '@/components/SubmissionCard';
import {
  ChevronDown, Trophy, Users, FileImage, Calendar, AlertCircle,
  UserCheck, UserPlus, UserMinus, CheckCircle2, Clock, XCircle,
} from 'lucide-react';

function Accordion({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <button
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-muted/50 transition"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="font-medium">{title}</span>
        <ChevronDown className={`w-4 h-4 text-foreground/40 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-5 pb-5 pt-1 text-sm text-foreground/70 whitespace-pre-wrap leading-relaxed border-t border-border">
          {children}
        </div>
      )}
    </div>
  );
}

function WinnerBadge({ rank }: { rank: number }) {
  const config = [
    { label: '1st Place', color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
    { label: '2nd Place', color: 'text-slate-300', bg: 'bg-slate-400/10' },
    { label: '3rd Place', color: 'text-amber-600', bg: 'bg-amber-600/10' },
  ];
  const c = config[rank - 1] ?? config[2];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${c.color} ${c.bg}`}>
      <Trophy className="w-3 h-3" /> {c.label}
    </span>
  );
}

export default function CompetitionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuthStore();
  const qc = useQueryClient();
  const [subSort, setSubSort] = useState<'recent' | 'popular'>('recent');
  const [subPage, setSubPage] = useState(1);
  const [partPage, setPartPage] = useState(1);
  const [regPage, setRegPage] = useState(1);
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);

  const { data: c, isLoading } = useQuery({
    queryKey: ['competition', id],
    queryFn: async () => (await api.get(`/competitions/${id}`)).data.data,
  });

  const { data: subsData } = useQuery({
    queryKey: ['competition-submissions', id, subSort, subPage],
    queryFn: async () =>
      (await api.get(`/competitions/${id}/submissions`, { params: { sort: subSort, page: subPage, limit: 10 } })).data.data,
    enabled: !!c,
  });

  const { data: participantsData } = useQuery({
    queryKey: ['competition-participants', id, partPage],
    queryFn: async () =>
      (await api.get(`/competitions/${id}/participants`, { params: { page: partPage, limit: 20 } })).data.data,
    enabled: !!c,
  });

  const { data: regData } = useQuery({
    queryKey: ['competition-registrations', id, regPage],
    queryFn: async () =>
      (await api.get(`/competitions/${id}/registrations`, { params: { page: regPage, limit: 20 } })).data.data,
    enabled: !!c,
  });

  const handleRegister = async () => {
    if (!isAuthenticated) return;
    setRegLoading(true);
    setRegError(null);
    try {
      const isRegistered = c?.currentUserRegistered;
      if (isRegistered) {
        await api.delete(`/competitions/${id}/register`);
      } else {
        await api.post(`/competitions/${id}/register`);
      }
      qc.invalidateQueries({ queryKey: ['competition', id] });
      qc.invalidateQueries({ queryKey: ['competition-registrations', id] });
    } catch (e: any) {
      setRegError(e.response?.data?.message ?? 'Something went wrong. Please try again.');
    } finally {
      setRegLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-10 space-y-4">
        <div className="h-64 rounded-2xl bg-muted animate-pulse" />
        <div className="h-8 w-64 rounded bg-muted animate-pulse" />
        <div className="h-20 rounded bg-muted animate-pulse" />
      </div>
    );
  }

  if (!c) return <div className="p-10 text-center text-foreground/50">Competition not found.</div>;

  const isCreator = !!user && c.createdBy?.id === user.id;
  const isPendingApproval = c.status === 'PENDING_APPROVAL';
  const isRejected = c.status === 'REJECTED';
  const isActive = c.status === 'ACTIVE';
  const isDraft = c.status === 'DRAFT';
  const isVoting = c.status === 'VOTING';
  const isClosed = c.status === 'CLOSED' || c.status === 'ARCHIVED' || c.status === 'VOTING';
  const isRegularUser = user?.role === 'USER';
  const isPastDeadline = c.endDate && new Date() > new Date(c.endDate);
  const atMaxSubmissions = isAuthenticated && c.currentUserSubmissionCount >= c.maxSubmissionsPerUser;
  const canParticipate = isAuthenticated && isRegularUser && !isCreator && isActive && !isPastDeadline && !atMaxSubmissions;
  const canRegister = isAuthenticated && isRegularUser && !isCreator && !isClosed;

  const submissions = subsData?.items ?? [];
  const totalSubPages = subsData?.totalPages ?? 0;
  const participants = participantsData?.items ?? [];
  const registrations = regData?.items ?? [];
  const totalRegistrations = c?.registrationCount ?? 0;

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">

      {/* Hero Banner */}
      {c.bannerUrl && (
        <div className="rounded-2xl overflow-hidden mb-6 h-64 md:h-80">
          <img src={c.bannerUrl} alt={c.title} className="w-full h-full object-cover" />
        </div>
      )}

      {/* Pending / Rejected banners — visible to creator and admins */}
      {isCreator && isPendingApproval && (
        <div className="mb-6 p-4 rounded-xl border border-yellow-500/40 bg-yellow-500/5 flex items-start gap-3">
          <Clock className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-yellow-300">Awaiting admin approval</p>
            <p className="text-xs text-foreground/50 mt-0.5">
              Your competition is under review. It will go live once an admin approves it.
            </p>
          </div>
        </div>
      )}

      {isCreator && isRejected && (
        <div className="mb-6 p-4 rounded-xl border border-red-500/40 bg-red-500/5 flex items-start gap-3">
          <XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-300">Competition rejected</p>
            {c.rejectionReason && (
              <p className="text-xs text-foreground/60 mt-0.5">Reason: {c.rejectionReason}</p>
            )}
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
        <div>
          <span className="text-xs uppercase tracking-wider text-primary font-semibold">{c.category}</span>
          <h1 className="font-display text-3xl md:text-4xl mt-1">{c.title}</h1>
          {c.createdBy && (
            <p className="text-sm text-foreground/50 mt-1">
              by{' '}
              <Link href={`/profile/${c.createdBy.username}`} className="hover:text-foreground transition">
                @{c.createdBy.username}
              </Link>
              {isCreator && (
                <span className="ml-2 px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-semibold uppercase tracking-wider">
                  You
                </span>
              )}
            </p>
          )}
          <div className="flex flex-wrap gap-2 mt-2">
            {c.tags?.map((tag: string) => (
              <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-muted text-foreground/50">#{tag}</span>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-end gap-3 shrink-0">
          {/* Status / countdown */}
          {isActive && c.endDate && (
            <div className="text-right">
              <p className="text-xs text-foreground/50 mb-1">Ends in</p>
              <CountdownTimer endDate={c.endDate} />
            </div>
          )}
          {isDraft && (
            <span className="text-xs font-medium px-2 py-1 rounded-lg bg-muted text-foreground/50 border border-border">
              Starts {c.startDate ? new Date(c.startDate).toLocaleDateString() : 'soon'}
            </span>
          )}
          {isVoting && (
            <span className="text-xs font-medium px-2 py-1 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/30">
              Voting in progress
            </span>
          )}
          {isClosed && <span className="text-sm font-medium text-red-400">Competition Closed</span>}

          {/* Creator label */}
          {isCreator ? (
            <div className="flex flex-col items-end gap-1">
              <span className="text-xs text-foreground/50 italic">You created this competition</span>
              <span className="text-xs text-foreground/40">Creators cannot register or submit</span>
            </div>
          ) : isAuthenticated ? (
            <div className="flex flex-col items-end gap-2">

              {/* Register / Withdraw button */}
              {regError && (
                <p className="text-xs text-red-400 text-right">{regError}</p>
              )}
              {canRegister && (
                c.currentUserRegistered ? (
                  <button
                    onClick={handleRegister}
                    disabled={regLoading}
                    className="group flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border border-green-500/50 text-green-400 bg-green-500/10 hover:border-red-500/50 hover:text-red-400 hover:bg-red-500/10 transition"
                  >
                    <span className="flex items-center gap-2 group-hover:hidden">
                      <CheckCircle2 className="w-4 h-4" /> Registered
                    </span>
                    <span className="hidden items-center gap-2 group-hover:flex">
                      <UserMinus className="w-4 h-4" /> Withdraw
                    </span>
                  </button>
                ) : (
                  <button
                    onClick={handleRegister}
                    disabled={regLoading}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border border-primary text-primary hover:bg-primary/10 transition"
                  >
                    <UserPlus className="w-4 h-4" /> Register
                  </button>
                )
              )}

              {/* Participate (submit entry) — only when ACTIVE */}
              {canParticipate && (
                <Link href={`/competitions/${id}/submit`} className="btn-primary">
                  Submit Entry →
                </Link>
              )}

              {/* Reason why can't participate */}
              {!canParticipate && isActive && (
                <div className="text-right space-y-0.5">
                  {atMaxSubmissions && (
                    <p className="text-xs text-yellow-400 flex items-center gap-1 justify-end">
                      <AlertCircle className="w-3 h-3" /> Max submissions reached
                    </p>
                  )}
                </div>
              )}
              {isDraft && (
                <p className="text-xs text-foreground/50">
                  Submissions open {c.startDate ? new Date(c.startDate).toLocaleDateString() : 'soon'}
                </p>
              )}
              {isVoting && <p className="text-xs text-blue-400">Submissions closed — voting underway</p>}
              {isClosed && <p className="text-xs text-foreground/50">Submissions closed</p>}
            </div>
          ) : (
            /* Logged-out: show register prompt for any non-closed competition */
            !isClosed && (
              <Link href={`/signin?next=/competitions/${id}`} className="btn-primary">
                Sign in to Register
              </Link>
            )
          )}
        </div>
      </div>

      {/* Stats row */}
      <div className="flex flex-wrap gap-6 text-sm text-foreground/60 mb-8 pb-8 border-b border-border">
        <span className="flex items-center gap-1.5">
          <UserCheck className="w-4 h-4" /> {totalRegistrations} registered
        </span>
        <span className="flex items-center gap-1.5">
          <FileImage className="w-4 h-4" /> {c.submissionCount ?? 0} entries
        </span>
        <span className="flex items-center gap-1.5">
          <Users className="w-4 h-4" /> {c.participantCount ?? 0} submitted
        </span>
        <span className="flex items-center gap-1.5">
          <Calendar className="w-4 h-4" />
          {c.startDate ? new Date(c.startDate).toLocaleDateString() : '—'} →{' '}
          {c.endDate ? new Date(c.endDate).toLocaleDateString() : '—'}
        </span>
        <span>Max {c.maxSubmissionsPerUser} entry/person</span>
      </div>

      {/* Description */}
      {c.description && (
        <p className="text-foreground/70 leading-relaxed mb-8">{c.description}</p>
      )}

      {/* Deadline warning */}
      {isActive && c.timeRemaining < 86400_000 && c.timeRemaining > 0 && (
        <div className="mb-6 p-4 rounded-xl border border-yellow-500/30 bg-yellow-500/5 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-400 shrink-0" />
          <p className="text-sm text-yellow-300">
            Less than 24 hours remaining — submit your entry before the deadline!
          </p>
        </div>
      )}

      {/* Rules & Info Accordion */}
      {(c.rules || c.policies || c.guidelines || c.submissionFormat) && (
        <div className="space-y-2 mb-10">
          {c.rules && <Accordion title="Rules">{c.rules}</Accordion>}
          {c.policies && <Accordion title="Policies">{c.policies}</Accordion>}
          {c.guidelines && <Accordion title="Guidelines">{c.guidelines}</Accordion>}
          {c.submissionFormat && (
            <Accordion title="Submission Format">
              Accepted format: <strong>{c.submissionFormat}</strong>
            </Accordion>
          )}
        </div>
      )}

      {/* Active Polls */}
      {c.polls?.length > 0 && (
        <div className="mb-10">
          <h2 className="font-display text-2xl mb-4">Live Polls</h2>
          <div className="space-y-4">
            {c.polls.map((poll: any) => (
              <PollWidget key={poll.id} pollId={poll.id} initialPoll={poll} />
            ))}
          </div>
        </div>
      )}

      {/* Winners */}
      {isClosed && c.winners?.length > 0 && (
        <div className="mb-10">
          <h2 className="font-display text-2xl mb-4 flex items-center gap-2">
            <Trophy className="w-6 h-6 text-yellow-400" /> Winners
          </h2>
          <div className="space-y-3">
            {[...c.winners].sort((a: any, b: any) => a.rank - b.rank).map((w: any) => (
              <div key={w.id} className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card">
                <WinnerBadge rank={w.rank} />
                {w.user?.avatarUrl && (
                  <img src={w.user.avatarUrl} alt={w.user.username} className="w-10 h-10 rounded-full object-cover" />
                )}
                <div>
                  <p className="font-medium">{w.user?.displayName ?? w.user?.username}</p>
                  {w.prize && <p className="text-sm text-foreground/50">Prize: {w.prize}</p>}
                </div>
                {w.submission?.thumbnailUrl && (
                  <img src={w.submission.thumbnailUrl} alt="entry" className="w-16 h-12 rounded-lg object-cover ml-auto" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Registered Users ──────────────────────────────────────────────────── */}
      <div className="mb-10">
        <h2 className="font-display text-2xl mb-4 flex items-center gap-2">
          <UserCheck className="w-6 h-6" />
          Registered
          <span className="text-base font-normal text-foreground/50">({totalRegistrations})</span>
        </h2>

        {registrations.length === 0 ? (
          <p className="text-sm text-foreground/40">
            No one has registered yet.{!isCreator && !isClosed && !isAuthenticated && ' Sign in to be the first!'}
          </p>
        ) : (
          <>
            <div className="flex flex-wrap gap-3">
              {registrations.map((r: any) => (
                <Link
                  key={r.id}
                  href={`/profile/${r.username}`}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl border border-border bg-card hover:border-primary/60 transition group"
                >
                  {r.avatarUrl ? (
                    <img src={r.avatarUrl} alt={r.username} className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm text-primary font-semibold">
                      {r.username?.[0]?.toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium group-hover:text-primary transition leading-tight">
                      {r.displayName ?? r.username}
                    </p>
                    <p className="text-[10px] text-foreground/40">@{r.username}</p>
                  </div>
                  {r.id === user?.id && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-400 ml-1" />
                  )}
                </Link>
              ))}
            </div>

            {regData?.totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-6">
                <button
                  onClick={() => setRegPage((p) => Math.max(1, p - 1))}
                  disabled={regPage === 1}
                  className="px-4 py-2 rounded-lg border border-border disabled:opacity-30 hover:border-primary transition text-sm"
                >
                  Previous
                </button>
                <span className="px-4 py-2 text-sm text-foreground/60">{regPage} / {regData.totalPages}</span>
                <button
                  onClick={() => setRegPage((p) => Math.min(regData.totalPages, p + 1))}
                  disabled={regPage === regData?.totalPages}
                  className="px-4 py-2 rounded-lg border border-border disabled:opacity-30 hover:border-primary transition text-sm"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Participants (submitted) ───────────────────────────────────────────── */}
      {participants.length > 0 && (
        <div className="mb-10">
          <h2 className="font-display text-2xl mb-4 flex items-center gap-2">
            <Users className="w-6 h-6" />
            Submitted
            <span className="text-base font-normal text-foreground/50">({c.participantCount ?? 0})</span>
          </h2>
          <div className="flex flex-wrap gap-3">
            {participants.map((p: any) => (
              <Link
                key={p.id}
                href={`/profile/${p.username}`}
                className="flex items-center gap-2 px-3 py-2 rounded-xl border border-border bg-card hover:border-primary/60 transition group"
              >
                {p.avatarUrl ? (
                  <img src={p.avatarUrl} alt={p.username} className="w-8 h-8 rounded-full object-cover" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm text-primary font-semibold">
                    {p.username?.[0]?.toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium group-hover:text-primary transition leading-tight">
                    {p.displayName ?? p.username}
                  </p>
                  <p className="text-[10px] text-foreground/40">
                    {p.submissionCount} {p.submissionCount === 1 ? 'entry' : 'entries'}
                  </p>
                </div>
              </Link>
            ))}
          </div>
          {participantsData?.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <button onClick={() => setPartPage((p) => Math.max(1, p - 1))} disabled={partPage === 1} className="px-4 py-2 rounded-lg border border-border disabled:opacity-30 hover:border-primary transition text-sm">Previous</button>
              <span className="px-4 py-2 text-sm text-foreground/60">{partPage} / {participantsData.totalPages}</span>
              <button onClick={() => setPartPage((p) => Math.min(participantsData.totalPages, p + 1))} disabled={partPage === participantsData?.totalPages} className="px-4 py-2 rounded-lg border border-border disabled:opacity-30 hover:border-primary transition text-sm">Next</button>
            </div>
          )}
        </div>
      )}

      {/* ── Entries Feed ──────────────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-2xl">Entries</h2>
          <div className="flex gap-2">
            {(['recent', 'popular'] as const).map((s) => (
              <button
                key={s}
                onClick={() => { setSubSort(s); setSubPage(1); }}
                className={`px-3 py-1 rounded-full text-sm border transition ${
                  subSort === s ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary'
                }`}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {submissions.length === 0 && (
          <div className="py-16 text-center text-foreground/40">
            <FileImage className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p>No entries yet.</p>
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {submissions.map((sub: any) => (
            <SubmissionCard key={sub.id} submission={sub} compact />
          ))}
        </div>

        {totalSubPages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            <button onClick={() => setSubPage((p) => Math.max(1, p - 1))} disabled={subPage === 1} className="px-4 py-2 rounded-lg border border-border disabled:opacity-30 hover:border-primary transition">Previous</button>
            <span className="px-4 py-2 text-sm text-foreground/60">{subPage} / {totalSubPages}</span>
            <button onClick={() => setSubPage((p) => Math.min(totalSubPages, p + 1))} disabled={subPage === totalSubPages} className="px-4 py-2 rounded-lg border border-border disabled:opacity-30 hover:border-primary transition">Next</button>
          </div>
        )}
      </div>
    </div>
  );
}
