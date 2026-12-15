'use client';

import * as React from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { apiRequest } from '@/lib/api-client';
import type { CourseItem } from '@/types/lms';

export default function TeacherAssignmentsOverviewPage() {
  const [courses, setCourses] = React.useState<CourseItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<CourseItem[]>('/api/v1/teacher/courses?scope=mine');
      setCourses(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar Course');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  return (
    <AppShell
      requiredRole="TEACHER"
      title="Tugas & Penilaian"
      breadcrumb="Portal Guru / Tugas & Penilaian"
    >
      {loading ? (
        <LoadingState message="Memuat daftar Course untuk pengelolaan tugas..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : courses.length === 0 ? (
        <EmptyState
          title="Belum Ada Course Ditugaskan"
          description="Tugas dikelola di dalam masing-masing Course yang ditugaskan kepada Anda."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {courses.map((course) => (
            <Card key={course.id}>
              <CardHeader className="flex flex-row items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-xs text-secondary">{course.subject?.code}</p>
                  <CardTitle>{course.title}</CardTitle>
                  <CardDescription>
                    {course._count?.assignments ?? 0} tugas aktif &bull; Kelas {course.class?.name}
                  </CardDescription>
                </div>
                <Button asChild size="sm">
                  <Link href={`/teacher/courses/${course.id}`}>Kelola Tugas</Link>
                </Button>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
