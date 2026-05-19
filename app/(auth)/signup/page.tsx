'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { signupSchema } from '@/lib/validators';
import { useState } from 'react';
import { api } from '@/lib/axios';
import Link from 'next/link';

type FormData = {
  username: string; displayName: string; email: string; password: string; confirmPassword: string;
};

export default function SignUpPage() {
  const [submitted, setSubmitted] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (d: FormData) => {
    setError(null);
    try { await api.post('/auth/signup', d); setSubmitted(true); }
    catch (e: any) { setError(e.response?.data?.message ?? 'Sign up failed'); }
  };

  if (submitted) return (
    <main className="min-h-screen grid place-items-center text-center px-6">
      <div className="max-w-md">
        <h1 className="font-display text-3xl mb-3">Check your email</h1>
        <p className="text-foreground/70">We just sent a verification link. Click it to activate your account.</p>
      </div>
    </main>
  );

  return (
    <main className="min-h-screen grid place-items-center px-4">
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-md space-y-5 rounded-2xl border border-border bg-muted p-8">
        <h1 className="font-display text-3xl">Create your account</h1>
        <input {...register('username')} placeholder="Username" className="input" />
        {errors.username && <p className="text-red-400 text-sm">{errors.username.message}</p>}
        <input {...register('displayName')} placeholder="Display name" className="input" />
        {errors.displayName && <p className="text-red-400 text-sm">{errors.displayName.message}</p>}
        <input {...register('email')} placeholder="Email" className="input" />
        {errors.email && <p className="text-red-400 text-sm">{errors.email.message}</p>}
        <div className="relative">
          <input {...register('password')} type={showPw ? 'text' : 'password'} placeholder="Password" className="input pr-16" />
          <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-3 top-2 text-xs text-primary">
            {showPw ? 'Hide' : 'Show'}
          </button>
        </div>
        {errors.password && <p className="text-red-400 text-sm">{errors.password.message}</p>}
        <input {...register('confirmPassword')} type={showPw ? 'text' : 'password'} placeholder="Confirm password" className="input" />
        {errors.confirmPassword && <p className="text-red-400 text-sm">{errors.confirmPassword.message}</p>}
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <button disabled={isSubmitting} className="btn-primary w-full">Create account</button>
        <p className="text-sm text-center">Already have one? <Link href="/signin" className="text-primary">Sign in</Link></p>
        <p className="text-sm text-center text-foreground/50">
          Organizing competitions?{' '}
          <Link href="/signup/organization" className="text-primary">Register as an Organization</Link>
        </p>
      </form>
    </main>
  );
}
