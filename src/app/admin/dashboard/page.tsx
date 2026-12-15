'use client';

import * as React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { apiRequest } from '@/lib/api-client';
import { formatDateTimeId } from '@/lib/utils';

interface AdminDashboardPayload {
  summary: {
    totalUsers: number;
    totalStudents: number;
    totalTeachers: number;
    totalSubjects: number;
    totalCourses: number;
    totalAccesses: number;
  };
  majorDistribution: Array<{
    id: string;
    code: string;
    name: string;
    studentCount: number;
    classCount: number;
    courseCount: number;
  }>;
  recentAuditLogs: Array<{
    id: string;
    action: string;
    entityType: string;
    createdAt: string;
    actor: { fullName: string; role: string } | null;
  }>;
}

export default function AdminDashboardPage() {
  const [data, setData] = React.useState<AdminDashboardPayload | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<AdminDashboardPayload>('/api/v1/admin/dashboard');
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat dashboard admin');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  return (
    <AppShell
      requiredRole="ADMIN"
      title="Dashboard Administrasi Sekolah"
      breadcrumb="Portal Admin / Dashboard"
    >
      {loading ? (
        <LoadingState message="Memuat statistik sekolah..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : data ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
            {[
              ['Total Pengguna', data.summary.totalUsers],
              ['Murid Aktif', data.summary.totalStudents],
              ['Guru Aktif', data.summary.totalTeachers],
              ['Subject Aktif', data.summary.totalSubjects],
              ['Total Course', data.summary.totalCourses],
              ['Akses Course', data.summary.totalAccesses],
            ].map(([label, val]) => (
              <Card key={String(label)}>
                <CardContent className="p-4">
                  <p className="text-xs font-medium text-text-secondary">{label}</p>
                  <p className="mt-1 text-2xl font-bold tabular-nums">{val}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-6">
              <CardHeader>
                <CardTitle>Distribusi per Jurusan</CardTitle>
                <CardDescription>Ringkasan murid, kelas, dan Course aktif</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.majorDistribution.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-md border border-outline-variant p-3.5"
                  >
                    <div>
                      <p className="font-mono text-xs font-semibold text-secondary">{m.code}</p>
                      <p className="font-medium text-on-surface">{m.name}</p>
                    </div>
                    <div className="flex gap-2 text-xs">
                      <Badge variant="default">{m.classCount} kelas</Badge>
                      <Badge variant="secondary">{m.studentCount} murid</Badge>
                      <Badge variant="primary">{m.courseCount} course</Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="lg:col-span-6">
              <CardHeader>
                <CardTitle>Aktivitas Sistem Terbaru</CardTitle>
                <CardDescription>Audit log aktivitas penting di server</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.recentAuditLogs.length === 0 ? (
                  <p className="text-sm text-text-secondary">Belum ada catatan aktivitas.</p>
                ) : (
                  data.recentAuditLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-center justify-between gap-2 border-b border-outline-variant pb-2.5 text-xs last:border-b-0"
                    >
                      <div>
                        <p className="font-mono font-semibold text-on-surface">{log.action}</p>
                        <p className="text-text-secondary">
                          {log.actor?.fullName ?? 'Sistem'} &bull; {log.entityType}
                        </p>
                      </div>
                      <span className="shrink-0 text-text-secondary">
                        {formatDateTimeId(log.createdAt)}
                      </span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
