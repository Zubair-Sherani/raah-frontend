import Link from 'next/link';
import { Users, FileImage } from 'lucide-react';
import { CountdownTimer } from './CountdownTimer';

const STATUS_STYLE: Record<string, string> = {
  ACTIVE: 'bg-green-500/10 text-green-400 border-green-500/30',
  VOTING: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
  DRAFT: 'bg-muted text-foreground/50 border-border',
  CLOSED: 'bg-red-500/10 text-red-400 border-red-500/30',
  ARCHIVED: 'bg-muted text-foreground/40 border-border',
};

export function CompetitionCard({ competition: c }: { competition: any }) {
  const isLive = c.status === 'ACTIVE' || c.status === 'VOTING';
  return (
    <Link
      href={`/competitions/${c.id}`}
      className="group block rounded-2xl border border-border bg-card overflow-hidden hover:border-primary/60 hover:shadow-lg hover:shadow-primary/5 transition-all duration-200"
    >
      <div className="relative h-44 bg-muted overflow-hidden">
        {c.bannerUrl ? (
          <img
            src={c.bannerUrl}
            alt={c.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-foreground/20">
            <FileImage className="w-10 h-10" />
          </div>
        )}
        <div className="absolute top-3 right-3 flex gap-2">
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${STATUS_STYLE[c.status] ?? STATUS_STYLE.DRAFT}`}>
            {c.status === 'ACTIVE' ? 'Live'
              : c.status === 'VOTING' ? 'Voting'
              : c.status === 'DRAFT' ? 'Coming Soon'
              : c.status === 'CLOSED' ? 'Closed'
              : 'Archived'}
          </span>
        </div>
        {isLive && c.endDate && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent px-4 py-3">
            <CountdownTimer endDate={c.endDate} />
          </div>
        )}
      </div>

      <div className="p-5">
        <span className="text-[11px] uppercase tracking-wider text-primary font-semibold">{c.category}</span>
        <h3 className="font-display text-lg mt-1 mb-2 leading-tight line-clamp-2">{c.title}</h3>

        {c.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {c.tags.slice(0, 3).map((tag: string) => (
              <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-foreground/50">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center gap-4 text-xs text-foreground/50">
          {c.submissionCount != null && (
            <span className="flex items-center gap-1">
              <FileImage className="w-3 h-3" />
              {c.submissionCount} entries
            </span>
          )}
          {c.participantCount != null && (
            <span className="flex items-center gap-1">
              <Users className="w-3 h-3" />
              {c.participantCount} participants
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
