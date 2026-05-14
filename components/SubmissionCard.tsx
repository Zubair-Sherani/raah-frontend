'use client';
import { useState } from 'react';
import { Heart, MessageCircle, Share2, Trophy, MapPin } from 'lucide-react';
import { api } from '@/lib/axios';
import { useAuthStore } from '@/store/authStore';

export function SubmissionCard({
  submission,
  compact = false,
}: {
  submission: any;
  compact?: boolean;
}) {
  const { isAuthenticated } = useAuthStore();
  const [likes, setLikes] = useState(submission.likesCount ?? 0);
  const [liked, setLiked] = useState(false);

  const handleLike = async () => {
    if (!isAuthenticated) return;
    try {
      if (liked) {
        await api.delete(`/submissions/${submission.id}/like`);
        setLikes((n: number) => Math.max(0, n - 1));
        setLiked(false);
      } else {
        await api.post(`/submissions/${submission.id}/like`);
        setLikes((n: number) => n + 1);
        setLiked(true);
      }
    } catch {
      // ignore
    }
  };

  const mediaUrl = submission.mediaUrls?.[0];

  return (
    <article className="rounded-2xl border border-border bg-card overflow-hidden group">
      {/* Media */}
      <div className="relative bg-muted overflow-hidden" style={{ aspectRatio: compact ? '16/9' : '4/3' }}>
        {mediaUrl ? (
          submission.mediaType === 'VIDEO' ? (
            <video
              src={mediaUrl}
              className="w-full h-full object-cover"
              muted
              loop
              playsInline
              onMouseEnter={(e) => (e.currentTarget as HTMLVideoElement).play()}
              onMouseLeave={(e) => (e.currentTarget as HTMLVideoElement).pause()}
            />
          ) : (
            <img
              src={mediaUrl}
              alt={submission.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          )
        ) : (
          <div className="w-full h-full flex items-center justify-center text-foreground/20 text-sm">
            No media
          </div>
        )}

        {submission.isWinner && (
          <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-yellow-400/20 border border-yellow-400/40 text-yellow-400 text-xs font-semibold">
            <Trophy className="w-3 h-3" /> Winner
          </div>
        )}

        {submission.taggedLocation && (
          <div className="absolute bottom-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/50 text-white text-[10px]">
            <MapPin className="w-2.5 h-2.5" />
            {submission.taggedLocation}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        {/* User */}
        <div className="flex items-center gap-2 mb-2">
          {submission.user?.avatarUrl ? (
            <img
              src={submission.user.avatarUrl}
              alt={submission.user.username}
              className="w-7 h-7 rounded-full object-cover"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary font-medium">
              {submission.user?.username?.[0]?.toUpperCase() ?? '?'}
            </div>
          )}
          <span className="text-sm font-medium">@{submission.user?.username ?? 'unknown'}</span>
        </div>

        <h3 className={`font-display leading-tight mb-1 ${compact ? 'text-base line-clamp-1' : 'text-lg'}`}>
          {submission.title}
        </h3>

        {!compact && submission.description && (
          <p className="text-sm text-foreground/60 line-clamp-2 mb-2">{submission.description}</p>
        )}

        {!compact && submission.hashtags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {submission.hashtags.slice(0, 5).map((tag: string) => (
              <span key={tag} className="text-[11px] text-primary/80">#{tag}</span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-5 text-sm text-foreground/60 mt-2">
          <button
            onClick={handleLike}
            className={`flex items-center gap-1.5 transition hover:text-foreground ${liked ? 'text-red-400' : ''}`}
          >
            <Heart className={`w-4 h-4 ${liked ? 'fill-red-400 text-red-400' : ''}`} />
            {likes}
          </button>
          <span className="flex items-center gap-1.5">
            <MessageCircle className="w-4 h-4" />
            {submission.commentsCount ?? 0}
          </span>
          <span className="flex items-center gap-1.5">
            <Share2 className="w-4 h-4" />
            {submission.sharesCount ?? 0}
          </span>
        </div>
      </div>
    </article>
  );
}
