'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = React.useState('');
  const [confirm, setConfirm] = React.useState('');
  const [status, setStatus] = React.useState<{ type: 'error' | 'ok'; text: string } | null>(null);
  const [saving, setSaving] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      setStatus({ type: 'error', text: 'Kata sandi baru minimal 8 karakter.' });
      return;
    }
    if (password !== confirm) {
      setStatus({ type: 'error', text: 'Konfirmasi kata sandi tidak cocok.' });
      return;
    }

    setSaving(true);
    setStatus(null);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setStatus({ type: 'error', text: 'Konfigurasi Supabase Auth belum tersedia.' });
        return;
      }
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setStatus({ type: 'error', text: error.message });
      } else {
        setStatus({ type: 'ok', text: 'Kata sandi berhasil diperbarui. Mengalihkan ke halaman masuk...' });
        setTimeout(() => router.push('/login/murid'), 1500);
      }
    } catch (err) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memperbarui kata sandi',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Atur Ulang Kata Sandi</CardTitle>
          <CardDescription>Masukkan kata sandi baru untuk akun School LMS Anda.</CardDescription>
        </CardHeader>
        <CardContent>
          {status ? (
            <div
              role={status.type === 'error' ? 'alert' : 'status'}
              className={`mb-4 rounded-md px-3.5 py-2.5 text-sm ${
                status.type === 'error'
                  ? 'bg-danger-container text-on-danger-container'
                  : 'bg-success-container text-on-success-container'
              }`}
            >
              {status.text}
            </div>
          ) : null}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="new-password">Kata Sandi Baru</Label>
              <Input
                id="new-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirm-password">Konfirmasi Kata Sandi</Label>
              <Input
                id="confirm-password"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full" disabled={saving}>
              {saving ? 'Menyimpan...' : 'Simpan Kata Sandi'}
            </Button>
            <div className="text-center">
              <Link href="/login/murid" className="text-xs font-medium text-secondary hover:underline">
                Kembali ke Portal Masuk
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
