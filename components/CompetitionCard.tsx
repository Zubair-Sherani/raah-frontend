import Link from 'next/link';
import { FileImage, UserCheck, Trophy, Shield, Clock, XCircle } from 'lucide-react';
import { CountdownTimer } from './CountdownTimer';

function StatusOverlay({ c }: { c: any }) {
  if (c.status === 'PENDING_APPROVAL') {
    return (
      <div className="absolute bottom-0 left-0 right-0 bg-yellow-900/80 px-4 py-2.5 flex items-center gap-2">
        <Clock className="w-3 h-3 text-yellow-400 shrink-0" />
        <span className="text-[10px] font-semibold text-yellow-300 uppercase tracking-wide">Pending Admin Approval</span>
      </div>
    );
  }
  if (c.status === 'REJECTED') {
    return (
      <div className="absolute bottom-0 left-0 right-0 bg-red-900/80 px-4 py-2.5 flex items-center gap-2">
        <XCircle className="w-3 h-3 text-red-400 shrink-0" />
        <span className="text-[10px] font-semibold text-red-300 uppercase tracking-wide">Rejected</span>
      </div>
    );
  }
  if (c.status === 'ACTIVE' && c.endDate) {
    return (
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent px-4 py-3 flex items-center justify-between">
        <span className="text-[10px] font-semibold text-green-400 uppercase tracking-wide">Live</span>
        <CountdownTimer endDate={c.endDate} />
      </div>
    );
  }
  if (c.status === 'DRAFT' && c.startDate) {
    return (
      <div className="absolute bottom-0 left-0 right-0 bg-black/60 px-4 py-2.5 flex items-center justify-between">
        <span className="text-[10px] font-semibold text-foreground/70 uppercase tracking-wide">Starting</span>
        <span className="text-xs text-white/80">{new Date(c.startDate).toLocaleDateString()}</span>
      </div>
    );
  }
  if (c.status === 'VOTING') {
    return (
      <div className="absolute bottom-0 left-0 right-0 bg-blue-900/70 px-4 py-2.5">
        <span className="text-[10px] font-semibold text-blue-300 uppercase tracking-wide">Voting in progress</span>
      </div>
    );
  }
  if (c.status === 'CLOSED' || c.status === 'ARCHIVED') {
    return (
      <div className="absolute bottom-0 left-0 right-0 bg-black/60 px-4 py-2.5 flex items-center gap-2">
        <Trophy className="w-3 h-3 text-yellow-400" />
        <span className="text-[10px] font-semibold text-foreground/60 uppercase tracking-wide">Closed</span>
      </div>
    );
  }
  return null;
}

const isAdmin = (role?: string) => role === 'ADMIN' || role === 'MODERATOR';

export function CompetitionCard({ competition: c }: { competition: any }) {
  const isPending = c.status === 'PENDING_APPROVAL';
  const isRejected = c.status === 'REJECTED';
  const isRaah = isAdmin(c.createdBy?.role);

  return (
    <Link
      href={`/competitions/${c.id}`}
      className={`group block rounded-2xl border bg-card overflow-hidden transition-all duration-200 hover:shadow-lg ${
        isPending
          ? 'border-yellow-500/40 hover:border-yellow-500/70'
          : isRejected
          ? 'border-red-500/30 hover:border-red-500/50 opacity-70'
          : 'border-border hover:border-primary/50 hover:shadow-primary/5'
      }`}
    >
      {/* Image */}
      <div className="relative bg-muted overflow-hidden" style={{ aspectRatio: '16/10' }}>
        {c.bannerUrl ? (
          <img
            src={c.bannerUrl}
            alt={c.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-foreground/15">
            <FileImage className="w-12 h-12" />
          </div>
        )}
        <StatusOverlay c={c} />
      </div>

      {/* Card body */}
      <div className="px-4 pt-3 pb-4 space-y-1.5">
        {/* Organizer */}
        <div className="flex items-center gap-1.5">
          {isRaah && (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary bg-primary/10 border border-primary/20 rounded-full px-2 py-0.5">
              <Shield className="w-2.5 h-2.5" /> RAAH Official
            </span>
          )}
          {!isRaah && (
            <p className="text-[11px] text-foreground/45 truncate">
              {c.createdBy?.orgName ?? c.createdBy?.displayName ?? c.createdBy?.username ?? '—'}
            </p>
          )}
        </div>

        {/* Title */}
        <h3 className="font-display text-base leading-snug line-clamp-2 group-hover:text-primary transition-colors">
          {c.title}
        </h3>

        {/* Stats */}
        <div className="flex gap-4 text-[11px] text-foreground/50">
          <span className="flex items-center gap-1">
            <UserCheck className="w-3 h-3" />
            {c.registrationCount ?? 0} registered
          </span>
          <span className="flex items-center gap-1">
            <FileImage className="w-3 h-3" />
            {c.submissionCount ?? 0} entries
          </span>
        </div>

        {/* Reward */}
        {c.prize && (
          <p className="text-sm font-semibold text-primary pt-0.5 truncate">{c.prize}</p>
        )}

        {/* Rejection reason */}
        {isRejected && c.rejectionReason && (
          <p className="text-[11px] text-red-400 line-clamp-2 pt-0.5">
            Reason: {c.rejectionReason}
          </p>
        )}
      </div>
    </Link>
  );
}
