'use client';

import * as React from 'react';
import Link from 'next/link';
import { CalendarDays, ClipboardList, FileCheck2 } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { apiRequest } from '@/lib/api-client';
import { formatDateTimeId } from '@/lib/utils';

interface CalendarPayload {
  assignments: Array<{
    id: string;
    title: string;
    dueAt: string;
    course: { id: string; title: string };
  }>;
  exams: Array<{
    id: string;
    title: string;
    startAt: string;
    endAt: string;
    durationMinutes: number;
    course: { id: string; title: string };
  }>;
}

export default function StudentCalendarPage() {
  const [data, setData] = React.useState<CalendarPayload | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<CalendarPayload>('/api/v1/student/calendar');
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat kalender akademik');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  return (
    <AppShell requiredRole="STUDENT" title="Kalender Akademik" breadcrumb="Portal Murid / Kalender">
      {loading ? (
        <LoadingState message="Memuat jadwal tugas dan ujian..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : data && data.assignments.length === 0 && data.exams.length === 0 ? (
        <EmptyState
          title="Jadwal Akademik Kosong"
          description="Belum ada tenggat tugas atau jadwal ujian pada Course yang Anda akses."
        />
      ) : data ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-secondary" aria-hidden="true" />
                <span>Tenggat Tugas</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.assignments.map((a) => (
                <Link
                  key={a.id}
                  href={`/student/courses/${a.course.id}`}
                  className="block rounded-md border border-outline-variant p-3 hover:bg-surface-subtle"
                >
                  <p className="font-medium text-on-surface">{a.title}</p>
                  <p className="text-xs text-text-secondary">
                    {a.course.title} &bull; {formatDateTimeId(a.dueAt)}
                  </p>
                </Link>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>Jadwal Ujian</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.exams.map((ex) => (
                <Link
                  key={ex.id}
                  href={`/student/exams/${ex.id}`}
                  className="block rounded-md border border-outline-variant p-3 hover:bg-surface-subtle"
                >
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-primary" aria-hidden="true" />
                    <p className="font-medium text-on-surface">{ex.title}</p>
                  </div>
                  <p className="mt-1 text-xs text-text-secondary">
                    {ex.course.title} &bull; {formatDateTimeId(ex.startAt)} ({ex.durationMinutes}{' '}
                    menit)
                  </p>
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      ) : null}
    </AppShell>
  );
}
