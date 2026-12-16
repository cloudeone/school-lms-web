'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, ClipboardCheck, Users } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { apiRequest } from '@/lib/api-client';
import { formatDateTimeId } from '@/lib/utils';
import type { CourseItem } from '@/types/lms';

interface TeacherDashboardPayload {
  assignedCourseCount: number;
  pendingGradingCount: number;
  courses: CourseItem[];
  recentSubmissions: Array<{
    id: string;
    status: string;
    submittedAt: string;
    student: { id: string; fullName: string; nis: string | null };
    assignment: { id: string; title: string; course: { id: string; title: string } };
  }>;
  courseGradeStats: Array<{
    courseId: string;
    courseTitle: string;
    assignmentAvg: number | null;
    examAvg: number | null;
  }>;
}

export default function TeacherDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = React.useState<TeacherDashboardPayload | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<TeacherDashboardPayload>('/api/v1/teacher/dashboard');
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat dashboard guru');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  return (
    <AppShell requiredRole="TEACHER" title="Dashboard Guru" breadcrumb="Portal Guru / Dashboard">
      {loading ? (
        <LoadingState message="Memuat ringkasan pengajaran Anda..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : data ? (
        <div className="space-y-6">
          <Card>
            <CardContent className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-secondary">
                  NIP: {user?.nip ?? '-'}
                </p>
                <h2 className="text-xl font-bold text-on-surface">
                  Selamat Datang, {user?.fullName}
                </h2>
                <p className="text-sm text-text-secondary">
                  Anda hanya dapat mengelola materi, tugas, ujian, dan nilai pada Course yang
                  ditugaskan kepada Anda.
                </p>
              </div>
              <Button asChild>
                <Link href="/teacher/courses">Kelola Course Saya</Link>
              </Button>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="p-4">
                <p className="text-xs font-medium text-text-secondary">Course Ditugaskan</p>
                <p className="mt-1 text-2xl font-bold tabular-nums">{data.assignedCourseCount}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-xs font-medium text-text-secondary">Menunggu Penilaian</p>
                <p className="mt-1 text-2xl font-bold tabular-nums">{data.pendingGradingCount}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-xs font-medium text-text-secondary">Total Murid Aktif</p>
                <p className="mt-1 text-2xl font-bold tabular-nums">
                  {data.courses.reduce((s, c) => s + (c._count?.studentAccesses ?? 0), 0)}
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>Course yang Ditugaskan</CardTitle>
                <CardDescription>Pilih Course untuk mengelola materi, tugas, dan ujian</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.courses.length === 0 ? (
                  <EmptyState
                    title="Belum Ada Course Ditugaskan"
                    description="Admin sekolah belum menugaskan Anda sebagai pengampu Course."
                  />
                ) : (
                  data.courses.map((course) => (
                    <div
                      key={course.id}
                      className="flex flex-col justify-between gap-3 rounded-md border border-outline-variant p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="font-mono text-xs text-secondary">{course.subject?.code}</p>
                        <p className="font-semibold text-on-surface">{course.title}</p>
                        <p className="flex items-center gap-3 text-xs text-text-secondary">
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3.5 w-3.5" aria-hidden="true" />
                            {course._count?.studentAccesses ?? 0} murid
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                            {course._count?.materials ?? 0} materi
                          </span>
                        </p>
                      </div>
                      <Button size="sm" variant="outline" asChild>
                        <Link href={`/teacher/courses/${course.id}`}>
                          <span>Kelola</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </Button>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ClipboardCheck className="h-4 w-4 text-secondary" aria-hidden="true" />
                  <span>Pengumpulan Terbaru</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.recentSubmissions.length === 0 ? (
                  <p className="text-sm text-text-secondary">
                    Tidak ada pengumpulan tugas yang menunggu pemeriksaan.
                  </p>
                ) : (
                  data.recentSubmissions.map((sub) => (
                    <Link
                      key={sub.id}
                      href={`/teacher/courses/${sub.assignment.course.id}`}
                      className="block rounded-md border border-outline-variant p-3 hover:bg-surface-subtle"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-on-surface">
                          {sub.student.fullName}
                        </p>
                        <Badge variant={sub.status === 'LATE' ? 'warning' : 'secondary'}>
                          {sub.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-text-secondary">
                        {sub.assignment.title} &bull; {formatDateTimeId(sub.submittedAt)}
                      </p>
                    </Link>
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
