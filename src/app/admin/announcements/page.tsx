'use client';

import * as React from 'react';
import { Bell, Send } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { apiRequest } from '@/lib/api-client';
import { formatDateTimeId } from '@/lib/utils';
import type { NotificationItem, Role } from '@/types/lms';

export default function AdminAnnouncementsPage() {
  const [items, setItems] = React.useState<NotificationItem[]>([]);
  const [title, setTitle] = React.useState('');
  const [message, setMessage] = React.useState('');
  const [targetRole, setTargetRole] = React.useState<'' | Role>('');
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<NotificationItem[]>('/api/v1/notifications');
      setItems(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat pengumuman');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  async function publish(e: React.FormEvent) {
    e.preventDefault();
    await apiRequest('/api/v1/notifications', {
      method: 'POST',
      body: JSON.stringify({
        title,
        message,
        targetRole: targetRole || null,
      }),
    });
    setTitle('');
    setMessage('');
    await load();
  }

  return (
    <AppShell
      requiredRole="ADMIN"
      title="Pengumuman & Notifikasi"
      breadcrumb="Portal Admin / Pengumuman"
    >
      {loading ? (
        <LoadingState message="Memuat pengumuman..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Buat Pengumuman Sekolah</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={publish} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="adm-ann-title">Judul</Label>
                    <Input
                      id="adm-ann-title"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="adm-ann-role">Target Peran</Label>
                    <Select
                      id="adm-ann-role"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value as '' | Role)}
                    >
                      <option value="">Semua Pengguna</option>
                      <option value="STUDENT">Hanya Murid</option>
                      <option value="TEACHER">Hanya Guru</option>
                    </Select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="adm-ann-msg">Isi Pengumuman</Label>
                  <Textarea
                    id="adm-ann-msg"
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>
                <Button type="submit">
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Publikasikan Pengumuman</span>
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-3">
            {items.map((item) => (
              <Card key={item.id}>
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Bell className="h-4 w-4 text-primary" aria-hidden="true" />
                      <span>{item.title}</span>
                    </CardTitle>
                    <Badge variant="default">{item.targetRole ?? 'SEMUA'}</Badge>
                  </div>
                  <CardDescription>{formatDateTimeId(item.createdAt)}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-on-surface-subtle">{item.message}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </AppShell>
  );
}
