'use client';

import * as React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { apiRequest } from '@/lib/api-client';
import { formatDateTimeId } from '@/lib/utils';

interface MonitoringPayload {
  courses: Array<{
    id: string;
    title: string;
    subject: { code: string; name: string };
    teacher: { fullName: string };
    class: { name: string };
    _count: {
      studentAccesses: number;
      materials: number;
      assignments: number;
      exams: number;
    };
  }>;
  accessLogs: Array<{
    id: string;
    action: string;
    occurredAt: string;
    student: { fullName: string; nis: string | null };
    course: { title: string };
  }>;
}

export default function AdminMonitoringPage() {
  const [data, setData] = React.useState<MonitoringPayload | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<MonitoringPayload>('/api/v1/admin/monitoring');
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat monitoring pembelajaran');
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
      title="Monitoring Pembelajaran"
      breadcrumb="Portal Admin / Monitoring"
    >
      {loading ? (
        <LoadingState message="Memuat aktivitas belajar dan akses Course..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : data ? (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Statistik Aktivitas Course</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {data.courses.length === 0 ? (
                <div className="p-6">
                  <EmptyState title="Belum Ada Course" description="Data Course belum tersedia." />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Course</TableHead>
                      <TableHead>Guru</TableHead>
                      <TableHead>Kelas</TableHead>
                      <TableHead>Murid Akses</TableHead>
                      <TableHead>Materi</TableHead>
                      <TableHead>Tugas</TableHead>
                      <TableHead>Ujian</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.courses.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell className="font-medium">{c.title}</TableCell>
                        <TableCell>{c.teacher.fullName}</TableCell>
                        <TableCell>{c.class.name}</TableCell>
                        <TableCell>{c._count.studentAccesses}</TableCell>
                        <TableCell>{c._count.materials}</TableCell>
                        <TableCell>{c._count.assignments}</TableCell>
                        <TableCell>{c._count.exams}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Riwayat Akses Course Murid Terbaru</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {data.accessLogs.length === 0 ? (
                <div className="p-6">
                  <EmptyState
                    title="Belum Ada Riwayat Akses"
                    description="Catatan akan terisi saat murid mengakses Course dan membuka workspace."
                  />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Murid</TableHead>
                      <TableHead>Course</TableHead>
                      <TableHead>Aksi</TableHead>
                      <TableHead>Waktu</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.accessLogs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell>{log.student.fullName}</TableCell>
                        <TableCell>{log.course.title}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{log.action}</Badge>
                        </TableCell>
                        <TableCell>{formatDateTimeId(log.occurredAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      ) : null}
    </AppShell>
  );
}
