'use client';

import * as React from 'react';
import { Bell, Send } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { apiRequest } from '@/lib/api-client';
import { formatDateTimeId } from '@/lib/utils';
import type { CourseItem, NotificationItem } from '@/types/lms';

export default function TeacherAnnouncementsPage() {
  const [courses, setCourses] = React.useState<CourseItem[]>([]);
  const [items, setItems] = React.useState<NotificationItem[]>([]);
  const [courseId, setCourseId] = React.useState('');
  const [title, setTitle] = React.useState('');
  const [message, setMessage] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cList, nList] = await Promise.all([
        apiRequest<CourseItem[]>('/api/v1/teacher/courses?scope=mine'),
        apiRequest<NotificationItem[]>('/api/v1/notifications'),
      ]);
      setCourses(cList);
      if (cList[0] && !courseId) setCourseId(cList[0].id);
      setItems(nList);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat pengumuman');
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  async function submitAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    if (!courseId) return;
    await apiRequest('/api/v1/notifications', {
      method: 'POST',
      body: JSON.stringify({ title, message, courseId }),
    });
    setTitle('');
    setMessage('');
    await load();
  }

  return (
    <AppShell requiredRole="TEACHER" title="Pengumuman Guru" breadcrumb="Portal Guru / Pengumuman">
      {loading ? (
        <LoadingState message="Memuat pengumuman..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Kirim Pengumuman Course</CardTitle>
              <CardDescription>
                Pengumuman akan tampil kepada seluruh murid yang mengakses Course terpilih.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {courses.length === 0 ? (
                <p className="text-sm text-text-secondary">
                  Anda belum mengampu Course untuk mengirim pengumuman.
                </p>
              ) : (
                <form onSubmit={submitAnnouncement} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="ann-course">Course Tujuan</Label>
                    <Select
                      id="ann-course"
                      value={courseId}
                      onChange={(e) => setCourseId(e.target.value)}
                    >
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="ann-title">Judul Pengumuman</Label>
                    <Input
                      id="ann-title"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="ann-msg">Isi Pesan</Label>
                    <Textarea
                      id="ann-msg"
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                  </div>
                  <Button type="submit">
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>Kirim Pengumuman</span>
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>

          {items.length === 0 ? (
            <EmptyState title="Belum Ada Pengumuman" description="Belum ada riwayat pengumuman." />
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <Card key={item.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Bell className="h-4 w-4 text-primary" aria-hidden="true" />
                      <span>{item.title}</span>
                    </CardTitle>
                    <CardDescription>
                      {item.course?.title ?? 'Sekolah'} &bull; {formatDateTimeId(item.createdAt)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-on-surface-subtle">{item.message}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
