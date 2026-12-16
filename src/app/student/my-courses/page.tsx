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
import { formatDateTimeId } from '@/lib/utils';
import type { CourseItem } from '@/types/lms';

interface MyCourseEntry {
  id: string;
  accessedAt: string;
  lastAccessedAt: string;
  accessCount: number;
  course: CourseItem;
}

export default function StudentMyCoursesPage() {
  const [items, setItems] = React.useState<MyCourseEntry[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<MyCourseEntry[]>('/api/v1/student/my-courses');
      setItems(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat My Course');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  return (
    <AppShell requiredRole="STUDENT" title="My Course" breadcrumb="Portal Murid / My Course">
      {loading ? (
        <LoadingState message="Memuat daftar Course yang sudah Anda akses..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : items.length === 0 ? (
        <EmptyState
          title="My Course Masih Kosong"
          description="Course hanya masuk ke My Course setelah Anda memilihnya melalui Subject dan menekan Access Course."
          action={
            <Button asChild>
              <Link href="/student/subjects">Jelajahi Subject</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((entry) => (
            <Card key={entry.id} className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-secondary">
                    {entry.course.subject?.code}
                  </span>
                  <Badge variant="success">Aktif</Badge>
                </div>
                <CardTitle className="flex items-center gap-2 pt-1">
                  <BookmarkCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>{entry.course.title}</span>
                </CardTitle>
                <CardDescription>Guru: {entry.course.teacher?.fullName}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-2 rounded-md border border-outline-variant bg-background p-3 text-center text-xs">
                  <div>
                    <p className="text-text-secondary">Materi</p>
                    <p className="font-semibold">{entry.course._count?.materials ?? 0}</p>
                  </div>
                  <div>
                    <p className="text-text-secondary">Tugas</p>
                    <p className="font-semibold">{entry.course._count?.assignments ?? 0}</p>
                  </div>
                  <div>
                    <p className="text-text-secondary">Ujian</p>
                    <p className="font-semibold">{entry.course._count?.exams ?? 0}</p>
                  </div>
                </div>
                <p className="text-xs text-text-secondary">
                  Terakhir dibuka: {formatDateTimeId(entry.lastAccessedAt)}
                </p>
                <Button className="w-full justify-between" asChild>
                  <Link href={`/student/courses/${entry.course.id}`}>
                    <span>Buka Course Workspace</span>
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
