'use client';

import * as React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { apiRequest } from '@/lib/api-client';

export default function AdminSettingsPage() {
  const [schoolName, setSchoolName] = React.useState('SMK Nusantara Digital');
  const [defaultKkm, setDefaultKkm] = React.useState('75');
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<{ schoolName?: string; defaultKkm?: number }>(
        '/api/v1/admin/settings',
      );
      if (res.schoolName) setSchoolName(String(res.schoolName));
      if (res.defaultKkm !== undefined) setDefaultKkm(String(res.defaultKkm));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat pengaturan sistem');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      await apiRequest('/api/v1/admin/settings', {
        method: 'PATCH',
        body: JSON.stringify({
          schoolName,
          defaultKkm: Number(defaultKkm) || 75,
        }),
      });
      setNotice('Pengaturan sistem berhasil disimpan.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell
      requiredRole="ADMIN"
      title="Pengaturan Sistem"
      breadcrumb="Portal Admin / Pengaturan"
    >
      {loading ? (
        <LoadingState message="Memuat konfigurasi sistem..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : (
        <div className="mx-auto max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle>Konfigurasi Dasar Sekolah</CardTitle>
              <CardDescription>
                Pengaturan institusi dan ambang ketuntasan (KKM) default untuk Course baru.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {notice ? (
                <div
                  role="status"
                  className="mb-4 rounded-md bg-success-container px-4 py-2.5 text-sm text-on-success-container"
                >
                  {notice}
                </div>
              ) : null}
              <form onSubmit={save} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="set-school">Nama Sekolah</Label>
                  <Input
                    id="set-school"
                    required
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="set-kkm">KKM Default</Label>
                  <Input
                    id="set-kkm"
                    type="number"
                    min={0}
                    max={100}
                    value={defaultKkm}
                    onChange={(e) => setDefaultKkm(e.target.value)}
                  />
                </div>
                <Button type="submit" disabled={saving}>
                  {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
