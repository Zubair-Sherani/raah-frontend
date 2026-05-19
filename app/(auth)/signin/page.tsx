'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { signinSchema } from '@/lib/validators';
import { useState, useEffect } from 'react';
import { api } from '@/lib/axios';
import { useAuthStore } from '@/store/authStore';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

type FormData = { email: string; password: string };

export default function SignInPage() {
  const router = useRouter();
  const params = useSearchParams();
  const setAuth = useAuthStore((s) => s.setAuth);
  const { isAuthenticated, isLoading } = useAuthStore();
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace(params.get('next') ?? '/');
    }
  }, [isAuthenticated, isLoading, router, params]);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(signinSchema),
  });

  const onSubmit = async (d: FormData) => {
    setError(null);
    try {
      const { data } = await api.post('/auth/signin', d);
      const payload = data.data ?? data;
      setAuth(payload.user, payload.accessToken);
      router.push(params.get('next') ?? '/');
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Sign in failed');
    }
  };

  return (
    <main className="min-h-screen grid place-items-center px-4">
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-md space-y-5 rounded-2xl border border-border bg-muted p-8">
        <h1 className="font-display text-3xl">Welcome back</h1>
        <input {...register('email')} placeholder="Email" className="input" />
        {errors.email && <p className="text-red-400 text-sm">{errors.email.message}</p>}
        <div className="relative">
          <input {...register('password')} type={showPw ? 'text' : 'password'} placeholder="Password" className="input pr-16" />
          <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-3 top-2 text-xs text-primary">
            {showPw ? 'Hide' : 'Show'}
          </button>
        </div>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <button disabled={isSubmitting} className="btn-primary w-full">Sign in</button>
        <div className="flex justify-between text-sm">
          <Link href="/forgot-password" className="text-primary">Forgot password?</Link>
          <Link href="/signup" className="text-primary">Create account</Link>
        </div>
      </form>
    </main>
  );
}
