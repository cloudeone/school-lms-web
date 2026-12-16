'use client';

import * as React from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select } from '@/components/ui/input';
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
import type { CourseItem } from '@/types/lms';

interface ProgressEntry {
  student: { id: string; fullName: string; nis: string | null };
  accessedAt: string;
  lastAccessedAt: string;
  accessCount: number;
  completedMaterials: number;
  totalMaterials: number;
}

export default function TeacherMaterialsProgressPage() {
  const [courses, setCourses] = React.useState<CourseItem[]>([]);
  const [selectedId, setSelectedId] = React.useState<string>('');
  const [progress, setProgress] = React.useState<ProgressEntry[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const loadCourses = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await apiRequest<CourseItem[]>('/api/v1/teacher/courses?scope=mine');
      setCourses(list);
      if (list[0]) {
        setSelectedId(list[0].id);
        const rows = await apiRequest<ProgressEntry[]>(
          `/api/v1/teacher/courses/${list[0].id}/progress`,
        );
        setProgress(rows);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat progres materi');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadCourses();
  }, [loadCourses]);

  async function onCourseChange(courseId: string) {
    setSelectedId(courseId);
    const rows = await apiRequest<ProgressEntry[]>(`/api/v1/teacher/courses/${courseId}/progress`);
    setProgress(rows);
  }

  return (
    <AppShell
      requiredRole="TEACHER"
      title="Materi & Progres Murid"
      breadcrumb="Portal Guru / Materi & Progres"
    >
      {loading ? (
        <LoadingState message="Memuat progres belajar murid..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadCourses()} />
      ) : courses.length === 0 ? (
        <EmptyState
          title="Belum Ada Course Ditugaskan"
          description="Progres murid tampil setelah Anda memiliki Course yang ditugaskan."
        />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <Select
              aria-label="Pilih Course"
              value={selectedId}
              onChange={(e) => void onCourseChange(e.target.value)}
              className="max-w-md"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
            {selectedId ? (
              <Button asChild>
                <Link href={`/teacher/courses/${selectedId}`}>Kelola Materi Course</Link>
              </Button>
            ) : null}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Progres Penyelesaian Materi</CardTitle>
              <CardDescription>
                Pantau jumlah materi yang sudah diselesaikan dan riwayat akses murid.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {progress.length === 0 ? (
                <div className="p-6">
                  <EmptyState
                    title="Belum Ada Murid Mengakses"
                    description="Belum ada murid yang mengakses Course ini."
                  />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>NIS</TableHead>
                      <TableHead>Nama Murid</TableHead>
                      <TableHead>Materi Selesai</TableHead>
                      <TableHead>Frekuensi Akses</TableHead>
                      <TableHead>Terakhir Dibuka</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {progress.map((row) => (
                      <TableRow key={row.student.id}>
                        <TableCell className="font-mono text-xs">
                          {row.student.nis ?? '-'}
                        </TableCell>
                        <TableCell className="font-medium">{row.student.fullName}</TableCell>
                        <TableCell>
                          {row.completedMaterials} / {row.totalMaterials}
                        </TableCell>
                        <TableCell>{row.accessCount}x</TableCell>
                        <TableCell>{formatDateTimeId(row.lastAccessedAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
