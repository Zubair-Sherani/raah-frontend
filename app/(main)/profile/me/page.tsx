'use client';
import { useAuthStore } from '@/store/authStore';
export default function MePage() {
  const user = useAuthStore((s) => s.user);
  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <h1 className="font-display text-3xl">My profile</h1>
      <pre className="mt-4 text-sm opacity-70">{JSON.stringify(user, null, 2)}</pre>
    </div>
  );
}
