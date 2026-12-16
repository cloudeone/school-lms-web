'use client';

import * as React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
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
import type { GradeRow } from '@/types/lms';

export default function StudentGradesPage() {
  const [rows, setRows] = React.useState<GradeRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<GradeRow[]>('/api/v1/student/grades');
      setRows(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat buku nilai');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  return (
    <AppShell requiredRole="STUDENT" title="Nilai Murid" breadcrumb="Portal Murid / Nilai">
      {loading ? (
        <LoadingState message="Memuat rekap nilai tugas dan ujian..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : rows.length === 0 ? (
        <EmptyState
          title="Belum Ada Data Nilai"
          description="Nilai tugas dan nilai ujian dari Course yang Anda akses akan tampil secara terpisah di sini."
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Buku Nilai Murid</CardTitle>
            <CardDescription>
              Rata-rata Tugas dan Rata-rata Ujian ditampilkan terpisah dan dibandingkan terhadap
              ambang ketuntasan (KKM).
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Course</TableHead>
                  <TableHead>Guru</TableHead>
                  <TableHead>KKM</TableHead>
                  <TableHead>Rata-rata Tugas</TableHead>
                  <TableHead>Rata-rata Ujian</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.courseId}>
                    <TableCell>
                      <p className="font-mono text-xs text-secondary">{row.subject.code}</p>
                      <p className="font-medium text-on-surface">{row.courseTitle}</p>
                    </TableCell>
                    <TableCell>{row.teacher.fullName}</TableCell>
                    <TableCell className="font-mono">{row.kkm}</TableCell>
                    <TableCell>
                      {row.assignmentAverage === null ? (
                        <span className="text-text-secondary">Belum ada</span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="font-semibold tabular-nums">
                            {row.assignmentAverage}
                          </span>
                          <Badge variant={row.meetsAssignmentKkm ? 'success' : 'warning'}>
                            {row.meetsAssignmentKkm ? 'Tuntas' : 'Di bawah KKM'}
                          </Badge>
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      {row.examAverage === null ? (
                        <span className="text-text-secondary">Belum ada</span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="font-semibold tabular-nums">{row.examAverage}</span>
                          <Badge variant={row.meetsExamKkm ? 'success' : 'warning'}>
                            {row.meetsExamKkm ? 'Tuntas' : 'Di bawah KKM'}
                          </Badge>
                        </div>
                      )}
                    </TableCell>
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
