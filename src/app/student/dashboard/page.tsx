'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, CalendarClock, Compass, FileCheck2 } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { apiRequest } from '@/lib/api-client';
import { formatDateTimeId } from '@/lib/utils';
import type { CourseItem, NotificationItem } from '@/types/lms';

interface StudentDashboardData {
  stats: {
    myCourseCount: number;
    availableSubjectCount: number;
    upcomingAssignmentCount: number;
    upcomingExamCount: number;
  };
  myCoursesPreview: Array<{
    accessId: string;
    accessedAt: string;
    lastAccessedAt: string;
    course: CourseItem;
  }>;
  upcomingAssignments: Array<{
    id: string;
    title: string;
    dueAt: string;
    course: { id: string; title: string };
    submissions: Array<{ id: string; status: string }>;
  }>;
  upcomingExams: Array<{
    id: string;
    title: string;
    startAt: string;
    durationMinutes: number;
    course: { id: string; title: string };
  }>;
  recentAnnouncements: NotificationItem[];
  recentActivities: Array<{
    id: string;
    action: string;
    occurredAt: string;
    course: { id: string; title: string };
  }>;
}

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = React.useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<StudentDashboardData>('/api/v1/student/dashboard');
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat dashboard murid');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  return (
    <AppShell requiredRole="STUDENT" title="Dashboard" breadcrumb="Portal Murid / Dashboard">
      {loading ? (
        <LoadingState message="Memuat ringkasan pembelajaran Anda..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : data ? (
        <div className="space-y-6">
          <Card className="border-outline-variant bg-surface">
            <CardContent className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wide text-secondary">
                  {user?.class?.name ?? 'Kelas belum diatur'} &bull;{' '}
                  {user?.major?.name ?? 'Jurusan belum diatur'}
                </p>
                <h2 className="text-xl font-bold text-on-surface">
                  Selamat Datang, {user?.fullName}
                </h2>
                <p className="text-sm text-text-secondary">
                  Mulai dari Subject untuk melihat Course yang tersedia untuk kelas Anda, lalu akses
                  Course untuk memasukkannya ke My Course.
                </p>
              </div>
              <Button asChild>
                <Link href="/student/subjects">
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span>Jelajahi Subject</span>
                </Link>
              </Button>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Card>
              <CardContent className="p-4">
                <p className="text-xs font-medium text-text-secondary">My Course Aktif</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-on-surface">
                  {data.stats.myCourseCount}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-xs font-medium text-text-secondary">Subject Tersedia</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-on-surface">
                  {data.stats.availableSubjectCount}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-xs font-medium text-text-secondary">Tugas Mendatang</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-on-surface">
                  {data.stats.upcomingAssignmentCount}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-xs font-medium text-text-secondary">Ujian Terjadwal</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-on-surface">
                  {data.stats.upcomingExamCount}
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-7">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Pratinjau My Course</CardTitle>
                  <CardDescription>Course yang sudah Anda akses secara eksplisit</CardDescription>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/student/my-courses">Lihat Semua</Link>
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.myCoursesPreview.length === 0 ? (
                  <EmptyState
                    title="Belum Ada Course di My Course"
                    description="Buka katalog Subject dan klik Access Course pada kelas yang tersedia untuk Anda."
                    action={
                      <Button size="sm" asChild>
                        <Link href="/student/subjects">Buka Subject</Link>
                      </Button>
                    }
                  />
                ) : (
                  data.myCoursesPreview.map((item) => (
                    <div
                      key={item.accessId}
                      className="flex flex-col justify-between gap-3 rounded-md border border-outline-variant p-4 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-xs text-secondary">
                          {item.course.subject?.code}
                        </p>
                        <p className="truncate font-semibold text-on-surface">
                          {item.course.title}
                        </p>
                        <p className="text-xs text-text-secondary">
                          Guru: {item.course.teacher?.fullName} &bull;{' '}
                          {item.course._count?.materials ?? 0} materi
                        </p>
                      </div>
                      <Button size="sm" variant="outline" asChild>
                        <Link href={`/student/courses/${item.course.id}`}>
                          <span>Buka Workspace</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </Button>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <div className="space-y-6 lg:col-span-5">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarClock className="h-4 w-4 text-warning" aria-hidden="true" />
                    <span>Tenggat Waktu Mendatang</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {data.upcomingAssignments.length === 0 ? (
                    <p className="text-sm text-text-secondary">
                      Tidak ada tugas mendekati tenggat waktu.
                    </p>
                  ) : (
                    data.upcomingAssignments.map((task) => (
                      <Link
                        key={task.id}
                        href={`/student/courses/${task.course.id}`}
                        className="block rounded-md border border-outline-variant p-3 hover:bg-surface-subtle"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-medium text-on-surface">
                            {task.title}
                          </p>
                          <Badge
                            variant={task.submissions.length > 0 ? 'success' : 'warning'}
                          >
                            {task.submissions.length > 0 ? 'Dikumpulkan' : 'Belum'}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-text-secondary">
                          {task.course.title} &bull; {formatDateTimeId(task.dueAt)}
                        </p>
                      </Link>
                    ))
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileCheck2 className="h-4 w-4 text-secondary" aria-hidden="true" />
                    <span>Aktivitas Akses Terbaru</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  {data.recentActivities.length === 0 ? (
                    <p className="text-sm text-text-secondary">Belum ada riwayat akses Course.</p>
                  ) : (
                    data.recentActivities.map((act) => (
                      <div
                        key={act.id}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <BookOpen className="h-3.5 w-3.5 shrink-0 text-secondary" aria-hidden="true" />
                          <span className="truncate font-medium text-on-surface">
                            {act.course.title}
                          </span>
                        </div>
                        <span className="shrink-0 text-text-secondary">
                          {formatDateTimeId(act.occurredAt)}
                        </span>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
