'use client';

import * as React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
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
import type { CourseItem } from '@/types/lms';

interface TeacherGradebookPayload {
  course: { id: string; title: string; kkm: number };
  rows: Array<{
    studentId: string;
    fullName: string;
    nis: string | null;
    assignmentAverage: number | null;
    examAverage: number | null;
    kkm: number;
    meetsAssignmentKkm: boolean | null;
    meetsExamKkm: boolean | null;
  }>;
}

export default function TeacherGradebookPage() {
  const [courses, setCourses] = React.useState<CourseItem[]>([]);
  const [selectedId, setSelectedId] = React.useState('');
  const [gradebook, setGradebook] = React.useState<TeacherGradebookPayload | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const loadGradebook = React.useCallback(async (courseId: string) => {
    const res = await apiRequest<TeacherGradebookPayload>(
      `/api/v1/teacher/courses/${courseId}/gradebook`,
    );
    setGradebook(res);
  }, []);

  const init = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await apiRequest<CourseItem[]>('/api/v1/teacher/courses?scope=mine');
      setCourses(list);
      if (list[0]) {
        setSelectedId(list[0].id);
        await loadGradebook(list[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat buku nilai');
    } finally {
      setLoading(false);
    }
  }, [loadGradebook]);

  React.useEffect(() => {
    void init();
  }, [init]);

  async function onCourseChange(courseId: string) {
    setSelectedId(courseId);
    await loadGradebook(courseId);
  }

  return (
    <AppShell
      requiredRole="TEACHER"
      title="Buku Nilai (Gradebook)"
      breadcrumb="Portal Guru / Buku Nilai"
    >
      {loading ? (
        <LoadingState message="Memuat buku nilai kelas..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void init()} />
      ) : courses.length === 0 ? (
        <EmptyState
          title="Belum Ada Course Ditugaskan"
          description="Buku nilai tersedia setelah Anda mengampu minimal satu Course."
        />
      ) : (
        <div className="space-y-6">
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

          {gradebook ? (
            <Card>
              <CardHeader>
                <CardTitle>{gradebook.course.title}</CardTitle>
                <CardDescription>
                  KKM: {gradebook.course.kkm} &bull; Rata-rata Tugas dan Rata-rata Ujian dihitung
                  terpisah.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                {gradebook.rows.length === 0 ? (
                  <div className="p-6">
                    <EmptyState
                      title="Belum Ada Murid Terdaftar"
                      description="Belum ada murid yang mengakses Course ini."
                    />
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>NIS</TableHead>
                        <TableHead>Nama Murid</TableHead>
                        <TableHead>Rata-rata Tugas</TableHead>
                        <TableHead>Rata-rata Ujian</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {gradebook.rows.map((row) => (
                        <TableRow key={row.studentId}>
                          <TableCell className="font-mono text-xs">{row.nis ?? '-'}</TableCell>
                          <TableCell className="font-medium">{row.fullName}</TableCell>
                          <TableCell>
                            {row.assignmentAverage === null ? (
                              '-'
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="font-semibold tabular-nums">
                                  {row.assignmentAverage}
                                </span>
                                <Badge variant={row.meetsAssignmentKkm ? 'success' : 'warning'}>
                                  {row.meetsAssignmentKkm ? 'Tuntas' : 'Remidi'}
                                </Badge>
                              </div>
                            )}
                          </TableCell>
                          <TableCell>
                            {row.examAverage === null ? (
                              '-'
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="font-semibold tabular-nums">
                                  {row.examAverage}
                                </span>
                                <Badge variant={row.meetsExamKkm ? 'success' : 'warning'}>
                                  {row.meetsExamKkm ? 'Tuntas' : 'Remidi'}
                                </Badge>
                              </div>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          ) : null}
        </div>
      )}
    </AppShell>
  );
}
