'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, BookmarkCheck } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { apiRequest } from '@/lib/api-client';
import type { CourseItem } from '@/types/lms';

export default function TeacherMyCoursesPage() {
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
      setError(err instanceof Error ? err.message : 'Gagal memuat Course Saya');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  return (
    <AppShell requiredRole="TEACHER" title="Course Saya" breadcrumb="Portal Guru / Course Saya">
      {loading ? (
        <LoadingState message="Memuat Course yang ditugaskan kepada Anda..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : courses.length === 0 ? (
        <EmptyState
          title="Belum Ada Course yang Ditugaskan"
          description="Admin perlu memasukkan Anda ke teacher pool Subject dan menugaskan Anda pada Course."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Card key={course.id} className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-secondary">{course.subject?.code}</span>
                  <Badge variant="primary">KKM {course.kkm}</Badge>
                </div>
                <CardTitle className="flex items-center gap-2 pt-1">
                  <BookmarkCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>{course.title}</span>
                </CardTitle>
                <CardDescription>
                  Kelas {course.class?.name} &bull; {course.semester?.name}{' '}
                  {course.academicYear?.name}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-4 gap-2 rounded-md border border-outline-variant bg-background p-2.5 text-center text-xs">
                  <div>
                    <p className="text-text-secondary">Murid</p>
                    <p className="font-semibold">{course._count?.studentAccesses ?? 0}</p>
                  </div>
                  <div>
                    <p className="text-text-secondary">Materi</p>
                    <p className="font-semibold">{course._count?.materials ?? 0}</p>
                  </div>
                  <div>
                    <p className="text-text-secondary">Tugas</p>
                    <p className="font-semibold">{course._count?.assignments ?? 0}</p>
                  </div>
                  <div>
                    <p className="text-text-secondary">Ujian</p>
                    <p className="font-semibold">{course._count?.exams ?? 0}</p>
                  </div>
                </div>
                <Button className="w-full justify-between" asChild>
                  <Link href={`/teacher/courses/${course.id}`}>
                    <span>Kelola Course</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
