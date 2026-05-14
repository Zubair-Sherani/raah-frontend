'use client';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/axios';
import Link from 'next/link';

export default function VerifyEmailPage() {
  const token = useSearchParams().get('token');
  const [state, setState] = useState<'loading' | 'ok' | 'err'>('loading');
  const [msg, setMsg] = useState('');
  useEffect(() => {
    if (!token) return setState('err');
    api.post('/auth/verify-email', { token })
      .then((r) => { setMsg(r.data.data?.message ?? r.data.message); setState('ok'); })
      .catch((e) => { setMsg(e.response?.data?.message ?? 'Invalid link'); setState('err'); });
  }, [token]);

  return (
    <main className="min-h-screen grid place-items-center px-6 text-center">
      <div className="max-w-md space-y-4">
        {state === 'loading' && <p>Verifying…</p>}
        {state === 'ok' && (<>
          <h1 className="font-display text-3xl">Email verified</h1>
          <p className="text-foreground/70">{msg}</p>
          <Link href="/signin" className="btn-primary inline-block">Go to sign in</Link>
        </>)}
        {state === 'err' && (<>
          <h1 className="font-display text-3xl">Link invalid</h1>
          <p className="text-foreground/70">{msg}</p>
        </>)}
      </div>
    </main>
  );
}
