'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { resetSchema } from '@/lib/validators';
import { useSearchParams, useRouter } from 'next/navigation';
import { api } from '@/lib/axios';
import { useState } from 'react';

type FormData = { newPassword: string; confirmPassword: string };

export default function ResetPasswordPage() {
  const token = useSearchParams().get('token');
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(resetSchema),
  });

  const onSubmit = async (d: FormData) => {
    setError(null);
    try { await api.post('/auth/reset-password', { token, ...d }); router.push('/signin'); }
    catch (e: any) { setError(e.response?.data?.message ?? 'Reset failed'); }
  };

  return (
    <main className="min-h-screen grid place-items-center px-4">
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-muted p-8">
        <h1 className="font-display text-3xl">Choose a new password</h1>
        <input {...register('newPassword')} type="password" placeholder="New password" className="input" />
        {errors.newPassword && <p className="text-red-400 text-sm">{errors.newPassword.message}</p>}
        <input {...register('confirmPassword')} type="password" placeholder="Confirm password" className="input" />
        {errors.confirmPassword && <p className="text-red-400 text-sm">{errors.confirmPassword.message}</p>}
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <button disabled={isSubmitting} className="btn-primary w-full">Reset password</button>
      </form>
    </main>
  );
}
