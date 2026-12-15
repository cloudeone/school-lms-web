'use client';

import * as React from 'react';
import { Bell, Check } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { apiRequest } from '@/lib/api-client';
import { formatDateTimeId } from '@/lib/utils';
import type { NotificationItem } from '@/types/lms';

export default function StudentAnnouncementsPage() {
  const [items, setItems] = React.useState<NotificationItem[]>([]);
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

  async function markRead(id: string) {
    await apiRequest(`/api/v1/notifications/${id}/read`, { method: 'POST' });
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, isRead: true } : item)));
  }

  return (
    <AppShell requiredRole="STUDENT" title="Pengumuman" breadcrumb="Portal Murid / Pengumuman">
      {loading ? (
        <LoadingState message="Memuat pengumuman..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : items.length === 0 ? (
        <EmptyState
          title="Belum Ada Pengumuman"
          description="Pengumuman sekolah maupun pengumuman Course akan tampil di halaman ini."
        />
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <Card key={item.id}>
              <CardHeader className="flex flex-row items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Bell className="h-4 w-4 text-primary" aria-hidden="true" />
                    <CardTitle>{item.title}</CardTitle>
                    <Badge variant={item.isRead ? 'default' : 'secondary'}>
                      {item.isRead ? 'Dibaca' : 'Baru'}
                    </Badge>
                  </div>
                  <CardDescription>
                    {item.sender?.fullName ?? 'Sistem'} &bull; {formatDateTimeId(item.createdAt)}
                    {item.course ? ` • ${item.course.title}` : ''}
                  </CardDescription>
                </div>
                {!item.isRead ? (
                  <Button size="sm" variant="outline" onClick={() => void markRead(item.id)}>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Tandai Dibaca</span>
                  </Button>
                ) : null}
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm text-on-surface-subtle">{item.message}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
