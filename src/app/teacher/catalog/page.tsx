'use client';

import * as React from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/auth/auth-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { apiRequest } from '@/lib/api-client';
import type { CourseItem } from '@/types/lms';

export default function TeacherCatalogCoursesPage() {
  const { user } = useAuth();
  const [courses, setCourses] = React.useState<CourseItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<CourseItem[]>('/api/v1/teacher/courses');
      setCourses(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat katalog Course');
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
      title="Katalog Course Sekolah"
      breadcrumb="Portal Guru / Katalog Course"
    >
      {loading ? (
        <LoadingState message="Memuat katalog Course..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : courses.length === 0 ? (
        <EmptyState title="Belum Ada Course" description="Belum ada Course yang dibuat oleh Admin." />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {courses.map((course) => {
            const isMine = course.teacherId === user?.id;
            return (
              <Card key={course.id}>
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-secondary">
                      {course.subject?.code}
                    </span>
                    <Badge variant={isMine ? 'success' : 'default'}>
                      {isMine ? 'Diampu Anda' : 'Read-Only'}
                    </Badge>
                  </div>
                  <CardTitle className="pt-1">{course.title}</CardTitle>
                  <CardDescription>
                    Pengampu: {course.teacher?.fullName} &bull; Kelas: {course.class?.name}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between text-xs text-text-secondary">
                  <span>
                    {course.semester?.name} {course.academicYear?.name} &bull; KKM {course.kkm}
                  </span>
                  {isMine ? (
                    <Button size="sm" asChild>
                      <Link href={`/teacher/courses/${course.id}`}>Kelola Course</Link>
                    </Button>
                  ) : null}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
