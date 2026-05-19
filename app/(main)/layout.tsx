'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore, AuthUser } from '@/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';
import { useEffect, useRef, useState } from 'react';
import { getSocket, disconnectSocket } from '@/lib/socket';
import { api } from '@/lib/axios';
import { LogOut, User } from 'lucide-react';

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = pathname === href || (href !== '/' && pathname.startsWith(href));
  return (
    <Link
      href={href}
      className={`text-sm transition-colors relative ${
        active
          ? 'text-foreground font-medium'
          : 'text-foreground/55 hover:text-foreground'
      }`}
    >
      {children}
      {active && (
        <span className="absolute -bottom-[17px] left-0 right-0 h-[2px] bg-primary rounded-full" />
      )}
    </Link>
  );
}

function UserMenu({ user }: { user: AuthUser }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const clearAuth = useAuthStore((s) => s.clearAuth);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSignOut = async () => {
    try { await api.post('/auth/signout'); } catch { /* ignore */ }
    clearAuth();
    router.push('/');
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 group"
      >
        {user.avatarUrl ? (
          <img src={user.avatarUrl} alt={user.username} className="w-8 h-8 rounded-full object-cover border border-border" />
        ) : (
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-semibold text-primary">
            {user.username?.[0]?.toUpperCase()}
          </div>
        )}
        <span className="text-sm font-medium group-hover:text-primary transition hidden sm:block">
          {user.displayName ?? user.username}
        </span>
      </button>

      {open && (
        <div
          className="absolute top-full right-0 mt-2 w-48 rounded-xl border border-border py-1 z-50 shadow-xl"
          style={{ backgroundColor: 'hsl(var(--card))', boxShadow: '0 8px 32px rgba(0,0,0,0.35)' }}
        >
          <Link
            href={`/profile/${user.username}`}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-foreground/80 hover:bg-white/10 transition"
          >
            <User className="w-4 h-4" /> Profile
          </Link>
          <div className="border-t border-border my-1" />
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 hover:bg-white/10 transition"
          >
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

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
      <header className="sticky top-0 z-40 backdrop-blur bg-background/90 border-b border-border">
        <nav className="mx-auto max-w-7xl flex items-center justify-between px-6 py-4">
          {/* Logo */}
          <Link href="/" className="font-display text-xl tracking-tight shrink-0">
            RAAH
          </Link>

          {/* Center nav */}
          <div className="flex items-center gap-7">
            <NavLink href="/competitions">Discover</NavLink>

            {!isLoading && isAuthenticated && (
              <NavLink href="/my-competitions">My Competitions</NavLink>
            )}

            {!isLoading && (user?.role === 'ADMIN' || user?.role === 'MODERATOR') && (
              <NavLink href="/admin/competitions">Approvals</NavLink>
            )}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-4 shrink-0">
            {!isLoading && isAuthenticated && unreadCount > 0 && (
              <Link href="/notifications" className="relative text-sm text-foreground/55 hover:text-foreground transition">
                Notifications
                <span className="absolute -top-2 -right-3 bg-primary text-primary-foreground text-[10px] rounded-full px-1.5 leading-4">
                  {unreadCount}
                </span>
              </Link>
            )}

            {isLoading ? (
              <div className="w-8 h-8 rounded-full bg-muted animate-pulse" />
            ) : user ? (
              <UserMenu user={user} />
            ) : (
              <Link href="/signin" className="text-sm px-4 py-1.5 rounded-xl border border-primary text-primary hover:bg-primary/10 transition">
                Sign in
              </Link>
            )}
          </div>
        </nav>
      </header>

      <main className="flex-1">{children}</main>
    </div>
  );
}
