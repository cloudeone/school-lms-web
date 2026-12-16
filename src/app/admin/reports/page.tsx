'use client';

import * as React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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

interface ReportRow {
  id: string;
  assignmentAverage: string | number | null;
  examAverage: string | number | null;
  kkmSnapshot: number;
  student: { fullName: string; nis: string | null };
  course: {
    title: string;
    class: { name: string };
    major: { code: string };
  };
}

export default function AdminReportsPage() {
  const [rows, setRows] = React.useState<ReportRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<ReportRow[]>('/api/v1/admin/reports');
      setRows(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat laporan akademik');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  return (
    <AppShell requiredRole="ADMIN" title="Laporan Akademik" breadcrumb="Portal Admin / Laporan">
      {loading ? (
        <LoadingState message="Memuat rekap nilai akademik..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : rows.length === 0 ? (
        <EmptyState
          title="Belum Ada Data Nilai"
          description="Rekap nilai tugas dan ujian murid akan tampil di sini setelah penilaian diterbitkan."
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Rekap Nilai Akademik Sekolah</CardTitle>
            <CardDescription>
              Rata-rata Tugas dan Rata-rata Ujian dilaporkan terpisah dengan KKM masing-masing
              Course.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Murid</TableHead>
                  <TableHead>Kelas</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>KKM</TableHead>
                  <TableHead>Rata-rata Tugas</TableHead>
                  <TableHead>Rata-rata Ujian</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.student.fullName}</TableCell>
                    <TableCell>{r.course.class.name}</TableCell>
                    <TableCell>{r.course.title}</TableCell>
                    <TableCell className="font-mono">{r.kkmSnapshot}</TableCell>
                    <TableCell>{r.assignmentAverage ?? '-'}</TableCell>
                    <TableCell>{r.examAverage ?? '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </AppShell>
  );
}
