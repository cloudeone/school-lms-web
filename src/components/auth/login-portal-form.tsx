'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, KeyRound, Loader2, School, UserCheck } from 'lucide-react';
import { getHomePathForRole, useAuth } from '@/components/auth/auth-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { apiRequest } from '@/lib/api-client';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import type { Role, UserProfile } from '@/types/lms';

const loginSchema = z.object({
  email: z.string().email('Masukkan alamat email sekolah yang valid'),
  password: z.string().min(6, 'Kata sandi minimal 6 karakter'),
});

type LoginValues = z.infer<typeof loginSchema>;

const DEMO_CREDENTIALS_BY_ROLE: Record<
  Role,
  { label: string; email: string; password: string }
> = {
  STUDENT: {
    label: 'Login Demo Murid',
    email: 'murid@smk.test',
    password: 'MuridLms123!',
  },
  TEACHER: {
    label: 'Login Demo Guru',
    email: 'guru@smk.test',
    password: 'GuruLms123!',
  },
  ADMIN: {
    label: 'Login Demo Admin',
    email: 'admin@smk.test',
    password: 'AdminLms123!',
  },
};

export function LoginPortalForm({
  expectedRole,
  heading,
  subheading,
  badgeText,
}: {
  expectedRole: Role;
  heading: string;
  subheading: string;
  badgeText: string;
}) {
  const router = useRouter();
  const { refreshProfile } = useAuth();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [resetMessage, setResetMessage] = React.useState<string | null>(null);
  const [resetMode, setResetMode] = React.useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const demo = DEMO_CREDENTIALS_BY_ROLE[expectedRole];

  function fillDemoCredentials() {
    setServerError(null);
    setResetMessage(null);
    setResetMode(false);
    setValue('email', demo.email, { shouldValidate: true, shouldDirty: true });
    setValue('password', demo.password, { shouldValidate: true, shouldDirty: true });
  }

  async function onSubmit(values: LoginValues) {
    setServerError(null);
    setResetMessage(null);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setServerError('Konfigurasi Supabase Auth belum tersedia.');
        return;
      }
      const { data, error } = await supabase.auth.signInWithPassword({
        email: values.email,
        password: values.password,
      });

      if (error || !data.session) {
        setServerError(error?.message ?? 'Email atau kata sandi tidak sesuai');
        return;
      }

      const profile = await apiRequest<UserProfile>('/api/v1/auth/me', {
        token: data.session.access_token,
      });

      if (profile.role !== expectedRole) {
        await supabase.auth.signOut();
        setServerError(
          `Akun Anda terdaftar sebagai ${profile.role}. Silakan masuk melalui portal yang sesuai.`,
        );
        return;
      }

      await refreshProfile();
      router.push(getHomePathForRole(profile.role));
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Gagal masuk ke portal');
    }
  }

  async function handlePasswordReset() {
    setServerError(null);
    setResetMessage(null);
    const email = getValues('email');
    if (!email || !email.includes('@')) {
      setServerError('Masukkan email Anda terlebih dahulu untuk mengirim tautan reset kata sandi.');
      return;
    }
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setServerError('Konfigurasi Supabase Auth belum tersedia.');
        return;
      }
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) {
        setServerError(error.message);
        return;
      }
      setResetMessage('Tautan pemulihan kata sandi telah dikirim ke email Anda.');
      setResetMode(false);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Gagal mengirim email reset');
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="h-16 border-b border-outline-variant bg-surface">
        <div className="mx-auto flex h-full max-w-5xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-on-primary">
              <School className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold text-on-surface">School LMS</p>
              <p className="text-xs text-text-secondary">SMK Nusantara Digital</p>
            </div>
          </Link>
          <div className="flex items-center gap-2 text-sm">
            <Link
              href="/login/murid"
              className="rounded-md px-3 py-2 font-medium text-on-surface-subtle hover:bg-surface-subtle"
            >
              Murid
            </Link>
            <Link
              href="/login/guru"
              className="rounded-md px-3 py-2 font-medium text-on-surface-subtle hover:bg-surface-subtle"
            >
              Guru
            </Link>
            <Link
              href="/login/admin"
              className="rounded-md px-3 py-2 font-medium text-on-surface-subtle hover:bg-surface-subtle"
            >
              Admin
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
        <Link
          href="/"
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary hover:text-on-surface"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>

        <Card>
          <CardHeader>
            <div className="mb-1 inline-flex w-fit rounded-full bg-primary-container px-2.5 py-0.5 text-xs font-semibold text-on-primary-container">
              {badgeText}
            </div>
            <CardTitle className="text-xl">{heading}</CardTitle>
            <CardDescription>{subheading}</CardDescription>
          </CardHeader>
          <CardContent>
            {serverError ? (
              <div
                role="alert"
                className="mb-4 rounded-md border border-danger-container bg-danger-container/40 px-3.5 py-2.5 text-sm text-on-danger-container"
              >
                {serverError}
              </div>
            ) : null}

            {resetMessage ? (
              <div
                role="status"
                className="mb-4 rounded-md border border-success-container bg-success-container/50 px-3.5 py-2.5 text-sm text-on-success-container"
              >
                {resetMessage}
              </div>
            ) : null}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email Sekolah</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="nama@smknusantaradigital.sch.id"
                  {...register('email')}
                />
                {errors.email ? (
                  <p className="text-xs text-danger">{errors.email.message}</p>
                ) : null}
              </div>

              {!resetMode ? (
                <div className="space-y-1.5">
                  <Label htmlFor="password">Kata Sandi</Label>
                  <Input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Masukkan kata sandi"
                    {...register('password')}
                  />
                  {errors.password ? (
                    <p className="text-xs text-danger">{errors.password.message}</p>
                  ) : null}
                </div>
              ) : null}

              {!resetMode ? (
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Memproses...</span>
                    </>
                  ) : (
                    <span>Masuk Portal</span>
                  )}
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="navy"
                  className="w-full"
                  onClick={() => void handlePasswordReset()}
                >
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  <span>Kirim Tautan Reset</span>
                </Button>
              )}

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setResetMode((prev) => !prev)}
                  className="text-xs font-medium text-secondary hover:underline"
                >
                  {resetMode ? 'Kembali ke form masuk' : 'Lupa kata sandi?'}
                </button>
              </div>
            </form>

            {!resetMode ? (
              <div className="mt-4 space-y-2 border-t border-outline-variant pt-4">
                <p className="text-center text-xs text-text-secondary">
                  Mode demo: isi email dan kata sandi secara otomatis
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={fillDemoCredentials}
                  disabled={isSubmitting}
                >
                  <UserCheck className="h-4 w-4" aria-hidden="true" />
                  <span>{demo.label}</span>
                </Button>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
