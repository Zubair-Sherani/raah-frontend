'use client';
import { useState } from 'react';
import { api } from '@/lib/axios';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/auth/forgot-password', { email });
    setDone(true);
  };
  if (done) return (
    <main className="min-h-screen grid place-items-center px-6 text-center">
      <p className="max-w-md">If that email is registered, we've sent a reset link.</p>
    </main>
  );
  return (
    <main className="min-h-screen grid place-items-center px-4">
      <form onSubmit={onSubmit} className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-muted p-8">
        <h1 className="font-display text-3xl">Reset password</h1>
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="input" required />
        <button className="btn-primary w-full">Send reset link</button>
      </form>
    </main>
  );
}
