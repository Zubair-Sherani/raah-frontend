'use client';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';
import { useEffect } from 'react';
import { getSocket, disconnectSocket } from '@/lib/socket';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const { user, accessToken, isAuthenticated, isLoading } = useAuthStore();
  const unreadCount = useNotificationStore((s) => s.unreadCount);
  const addNotification = useNotificationStore((s) => s.addNotification);

  useEffect(() => {
    if (!accessToken) return;
    const sock = getSocket(accessToken);
    sock.on('notification:new', (n) => addNotification(n));
    return () => disconnectSocket();
  }, [accessToken]);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 backdrop-blur bg-background/80 border-b border-border">
        <nav className="mx-auto max-w-7xl flex items-center justify-between px-6 py-4">
          <Link href="/" className="font-display text-xl">RAAH</Link>
          <div className="flex items-center gap-6 text-sm">
            <Link href="/discover">Discover</Link>
            <Link href="/competitions">Competitions</Link>
            <Link href="/winners">Winners</Link>

            {/* Only show auth-required links once we know the auth state */}
            {!isLoading && isAuthenticated && (
              <>
                <Link href="/studio">Studio</Link>
                <Link href="/notifications" className="relative">
                  Notifications
                  {unreadCount > 0 && (
                    <span className="absolute -top-2 -right-3 bg-primary text-primary-foreground text-[10px] rounded-full px-1.5">
                      {unreadCount}
                    </span>
                  )}
                </Link>
              </>
            )}

            {isLoading ? (
              <div className="w-16 h-4 rounded bg-muted animate-pulse" />
            ) : user ? (
              <Link href={`/profile/${user.username}`} className="font-medium">
                @{user.username}
              </Link>
            ) : (
              <Link href="/signin" className="text-primary">Sign in</Link>
            )}
          </div>
        </nav>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
