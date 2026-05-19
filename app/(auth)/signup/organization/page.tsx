'use client';
import { useState } from 'react';
import { api } from '@/lib/axios';
import Link from 'next/link';
import { Building2, CheckCircle2 } from 'lucide-react';

export default function OrgSignUpPage() {
  const [form, setForm] = useState({
    orgName: '', username: '', email: '', password: '', confirmPassword: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await api.post('/auth/signup/organization', form);
      setSubmitted(true);
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Sign up failed');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <main className="min-h-screen grid place-items-center text-center px-6">
        <div className="max-w-md space-y-4">
          <CheckCircle2 className="w-14 h-14 text-green-400 mx-auto" />
          <h1 className="font-display text-3xl">Check your email</h1>
          <p className="text-foreground/70">
            We sent a verification link to <strong>{form.email}</strong>. Click it to activate your organization account.
          </p>
          <Link href="/signin" className="inline-block text-primary text-sm hover:underline">
            Back to sign in →
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen grid place-items-center px-4 py-10">
      <form onSubmit={onSubmit} className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-card p-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Building2 className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="font-display text-2xl leading-tight">Organization Sign Up</h1>
            <p className="text-xs text-foreground/50">Create competitions on RAAH</p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Organization Name <span className="text-red-400">*</span></label>
          <input
            value={form.orgName}
            onChange={set('orgName')}
            placeholder="e.g. Acme Corp, City Arts Council"
            className="input w-full"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Username <span className="text-red-400">*</span></label>
          <input
            value={form.username}
            onChange={set('username')}
            placeholder="acmecorp"
            className="input w-full"
            required
            pattern="^[a-zA-Z0-9_]{3,20}$"
            title="3-20 characters, letters, numbers and underscores only"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Email <span className="text-red-400">*</span></label>
          <input
            type="email"
            value={form.email}
            onChange={set('email')}
            placeholder="hello@acmecorp.com"
            className="input w-full"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Password <span className="text-red-400">*</span></label>
          <div className="relative">
            <input
              type={showPw ? 'text' : 'password'}
              value={form.password}
              onChange={set('password')}
              placeholder="Min. 8 characters"
              className="input w-full pr-16"
              required
              minLength={8}
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              className="absolute right-3 top-2.5 text-xs text-primary"
            >
              {showPw ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Confirm Password <span className="text-red-400">*</span></label>
          <input
            type={showPw ? 'text' : 'password'}
            value={form.confirmPassword}
            onChange={set('confirmPassword')}
            placeholder="Repeat password"
            className="input w-full"
            required
          />
        </div>

        {error && <p className="text-red-400 text-sm">{error}</p>}

        <button disabled={loading} className="btn-primary w-full">
          {loading ? 'Creating account…' : 'Create Organization Account'}
        </button>

        <div className="text-sm text-center text-foreground/50 space-y-1 pt-1">
          <p>
            Signing up as a person?{' '}
            <Link href="/signup" className="text-primary hover:underline">User sign up</Link>
          </p>
          <p>
            Already have an account?{' '}
            <Link href="/signin" className="text-primary hover:underline">Sign in</Link>
          </p>
        </div>
      </form>
    </main>
  );
}
