'use client';
import { useNotificationStore } from '@/store/notificationStore';
export default function NotificationsPage() {
  const items = useNotificationStore((s) => s.notifications);
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="font-display text-3xl mb-6">Notifications</h1>
      {items.length === 0 && <p className="text-foreground/60">No notifications yet.</p>}
      {items.map((n) => (
        <div key={n.id} className="rounded-xl border border-border bg-muted p-4 mb-3">{n.message}</div>
      ))}
    </div>
  );
}
