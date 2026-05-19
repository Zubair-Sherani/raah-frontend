'use client';
import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { api } from '@/lib/axios';
import { useAuthStore } from '@/store/authStore';
import { SubmissionCard } from '@/components/SubmissionCard';
import { FollowListModal } from '@/components/FollowListModal';
import {
  MapPin, Globe, Users, UserPlus, UserMinus, Settings,
  FileImage, X, Check, LayoutGrid,
} from 'lucide-react';

type FollowTab = 'followers' | 'following';

export default function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const { user: me, isAuthenticated } = useAuthStore();
  const qc = useQueryClient();
  const [subPage, setSubPage] = useState(1);
  const [editOpen, setEditOpen] = useState(false);
  const [followModal, setFollowModal] = useState<FollowTab | null>(null);
  const [editForm, setEditForm] = useState({
    displayName: '', bio: '', location: '', website: '', avatarUrl: '',
  });
  const [saving, setSaving] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile', username],
    queryFn: async () => (await api.get(`/users/${username}`)).data.data,
  });

  const { data: subsData } = useQuery({
    queryKey: ['user-submissions', username, subPage],
    queryFn: async () =>
      (await api.get(`/users/${username}/submissions`, { params: { page: subPage, limit: 12 } })).data.data,
    enabled: !!profile,
  });

  const isMe = !!me && profile?.username === me.username;

  const handleFollow = async () => {
    if (!isAuthenticated || !profile) return;
    setFollowLoading(true);
    try {
      if (profile.isFollowing) {
        await api.delete(`/users/${profile.id}/follow`);
      } else {
        await api.post(`/users/${profile.id}/follow`);
      }
      qc.invalidateQueries({ queryKey: ['profile', username] });
    } catch {
      // ignore
    } finally {
      setFollowLoading(false);
    }
  };

  const openEdit = () => {
    setEditForm({
      displayName: profile?.displayName ?? '',
      bio: profile?.bio ?? '',
      location: profile?.location ?? '',
      website: profile?.website ?? '',
      avatarUrl: profile?.avatarUrl ?? '',
    });
    setEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch('/users/me', editForm);
      qc.invalidateQueries({ queryKey: ['profile', username] });
      setEditOpen(false);
    } catch {
      // ignore
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-10 space-y-4">
        <div className="h-52 rounded-2xl bg-muted animate-pulse" />
        <div className="flex gap-4 items-end -mt-12 px-4">
          <div className="w-24 h-24 rounded-full bg-muted animate-pulse border-4 border-background" />
          <div className="flex-1 space-y-2 pb-2">
            <div className="h-6 w-40 bg-muted rounded animate-pulse" />
            <div className="h-4 w-24 bg-muted rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="p-10 text-center text-foreground/50">
        <p className="text-lg">User not found.</p>
        <Link href="/competitions" className="mt-4 inline-block text-primary hover:underline text-sm">
          Browse competitions →
        </Link>
      </div>
    );
  }

  const submissions = subsData?.items ?? [];
  const totalSubPages = subsData?.totalPages ?? 0;

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">

      {/* Cover */}
      <div
        className="h-48 md:h-60 rounded-2xl overflow-hidden relative"
        style={{
          background: profile.coverUrl
            ? undefined
            : 'linear-gradient(135deg, hsl(var(--primary)/0.35) 0%, hsl(var(--primary)/0.08) 100%)',
        }}
      >
        {profile.coverUrl && (
          <img src={profile.coverUrl} alt="cover" className="w-full h-full object-cover" />
        )}
      </div>

      {/* Avatar + action row */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 -mt-12 mb-6">
        <div>
          {profile.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={profile.username}
              className="w-24 h-24 rounded-full object-cover border-4 border-background"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-primary/20 border-4 border-background flex items-center justify-center text-3xl text-primary font-bold">
              {profile.username?.[0]?.toUpperCase()}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 sm:pb-2">
          {isMe ? (
            <button
              onClick={openEdit}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-sm font-medium hover:border-primary hover:text-primary transition"
            >
              <Settings className="w-4 h-4" /> Edit Profile
            </button>
          ) : isAuthenticated ? (
            <button
              onClick={handleFollow}
              disabled={followLoading}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition ${
                profile.isFollowing
                  ? 'border-border text-foreground/70 hover:border-red-500/50 hover:text-red-400'
                  : 'border-primary text-primary hover:bg-primary/10'
              }`}
            >
              {profile.isFollowing ? (
                <><UserMinus className="w-4 h-4" /> Unfollow</>
              ) : (
                <><UserPlus className="w-4 h-4" /> Follow</>
              )}
            </button>
          ) : (
            <Link
              href={`/signin?next=/profile/${username}`}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-primary text-primary text-sm font-medium hover:bg-primary/10 transition"
            >
              <UserPlus className="w-4 h-4" /> Follow
            </Link>
          )}
        </div>
      </div>

      {/* Bio section */}
      <div className="mb-8">
        <h1 className="font-display text-2xl md:text-3xl">
          {profile.displayName ?? profile.username}
        </h1>
        <p className="text-foreground/50 text-sm mt-0.5">@{profile.username}</p>

        {profile.bio && (
          <p className="text-foreground/70 mt-3 leading-relaxed max-w-xl">{profile.bio}</p>
        )}

        <div className="flex flex-wrap gap-x-5 gap-y-1 mt-3 text-sm text-foreground/50">
          {profile.location && (
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> {profile.location}
            </span>
          )}
          {profile.website && (
            <a
              href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 hover:text-primary transition"
            >
              <Globe className="w-3.5 h-3.5" />
              {profile.website.replace(/^https?:\/\//, '')}
            </a>
          )}
        </div>

        <div className="flex flex-wrap gap-5 mt-4 text-sm">
          <button
            onClick={() => setFollowModal('followers')}
            className="text-foreground/60 hover:text-foreground transition text-left"
          >
            <span className="font-semibold text-foreground">{profile.followerCount ?? 0}</span>{' '}
            <span className="inline-flex items-center gap-1">
              <Users className="w-3.5 h-3.5" /> followers
            </span>
          </button>
          <button
            onClick={() => setFollowModal('following')}
            className="text-foreground/60 hover:text-foreground transition text-left"
          >
            <span className="font-semibold text-foreground">{profile.followingCount ?? 0}</span> following
          </button>
          <div className="text-foreground/60">
            <span className="font-semibold text-foreground">{profile.submissionCount ?? 0}</span>{' '}
            <span className="inline-flex items-center gap-1"><LayoutGrid className="w-3.5 h-3.5" /> entries</span>
          </div>
        </div>
      </div>

      <div className="border-t border-border mb-8" />

      {/* Submissions grid */}
      <div>
        <h2 className="font-display text-xl mb-5 flex items-center gap-2">
          <FileImage className="w-5 h-5" />
          Entries
          {subsData?.total != null && (
            <span className="text-base font-normal text-foreground/50">({subsData.total})</span>
          )}
        </h2>

        {submissions.length === 0 ? (
          <div className="py-16 text-center text-foreground/40">
            <FileImage className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p>{isMe ? "You haven't submitted any entries yet." : `${profile.displayName ?? profile.username} hasn't submitted any entries yet.`}</p>
            {isMe && (
              <Link href="/competitions" className="mt-3 inline-block text-primary text-sm hover:underline">
                Browse competitions →
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {submissions.map((sub: any) => (
                <SubmissionCard key={sub.id} submission={sub} compact />
              ))}
            </div>

            {totalSubPages > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                <button
                  onClick={() => setSubPage((p) => Math.max(1, p - 1))}
                  disabled={subPage === 1}
                  className="px-4 py-2 rounded-lg border border-border disabled:opacity-30 hover:border-primary transition text-sm"
                >
                  Previous
                </button>
                <span className="px-4 py-2 text-sm text-foreground/60">{subPage} / {totalSubPages}</span>
                <button
                  onClick={() => setSubPage((p) => Math.min(totalSubPages, p + 1))}
                  disabled={subPage === totalSubPages}
                  className="px-4 py-2 rounded-lg border border-border disabled:opacity-30 hover:border-primary transition text-sm"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Edit Profile Modal */}
      {editOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setEditOpen(false); }}
        >
          <div className="bg-card border border-border rounded-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-xl">Edit Profile</h2>
              <button
                onClick={() => setEditOpen(false)}
                className="p-1.5 rounded-lg hover:bg-muted transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Display Name</label>
                <input
                  value={editForm.displayName}
                  onChange={(e) => setEditForm((f) => ({ ...f, displayName: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background focus:outline-none focus:border-primary transition text-sm"
                  placeholder="Your name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Bio</label>
                <textarea
                  value={editForm.bio}
                  onChange={(e) => setEditForm((f) => ({ ...f, bio: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background focus:outline-none focus:border-primary transition text-sm resize-none"
                  placeholder="Tell people about yourself..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Location</label>
                <input
                  value={editForm.location}
                  onChange={(e) => setEditForm((f) => ({ ...f, location: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background focus:outline-none focus:border-primary transition text-sm"
                  placeholder="City, Country"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Website</label>
                <input
                  value={editForm.website}
                  onChange={(e) => setEditForm((f) => ({ ...f, website: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background focus:outline-none focus:border-primary transition text-sm"
                  placeholder="https://yoursite.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Avatar URL</label>
                <input
                  value={editForm.avatarUrl}
                  onChange={(e) => setEditForm((f) => ({ ...f, avatarUrl: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background focus:outline-none focus:border-primary transition text-sm"
                  placeholder="https://..."
                />
                {editForm.avatarUrl && (
                  <img
                    src={editForm.avatarUrl}
                    alt="preview"
                    className="w-14 h-14 rounded-full object-cover mt-2 border border-border"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                  />
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="flex-1 px-4 py-2 rounded-xl border border-border text-sm font-medium hover:border-foreground/30 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition disabled:opacity-60"
                >
                  <Check className="w-4 h-4" />
                  {saving ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Follow List Modal */}
      {followModal && (
        <FollowListModal
          username={username}
          initialTab={followModal}
          onClose={() => setFollowModal(null)}
        />
      )}
    </div>
  );
}
