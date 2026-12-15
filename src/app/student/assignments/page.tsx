'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, ClipboardList } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { apiRequest } from '@/lib/api-client';
import { formatDateTimeId } from '@/lib/utils';
import type { AssignmentItem } from '@/types/lms';

export default function StudentAssignmentsPage() {
  const [items, setItems] = React.useState<AssignmentItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<AssignmentItem[]>('/api/v1/student/assignments');
      setItems(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar tugas');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  return (
    <AppShell requiredRole="STUDENT" title="Tugas Murid" breadcrumb="Portal Murid / Tugas">
      {loading ? (
        <LoadingState message="Memuat daftar tugas dari My Course..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : items.length === 0 ? (
        <EmptyState
          title="Belum Ada Tugas"
          description="Tugas akan tampil di sini setelah Anda mengakses Course yang memiliki tugas aktif."
          action={
            <Button asChild>
              <Link href="/student/my-courses">Lihat My Course</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <Card key={item.id}>
              <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-medium text-secondary">{item.course?.title}</p>
                  <CardTitle className="flex items-center gap-2">
                    <ClipboardList className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span>{item.title}</span>
                  </CardTitle>
                  <CardDescription>Batas pengumpulan: {formatDateTimeId(item.dueAt)}</CardDescription>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={item.submission ? 'success' : 'warning'}>
                    {item.submission ? item.submission.status : 'Belum Dikumpulkan'}
                  </Badge>
                  {item.submission?.isGradePublished ? (
                    <Badge variant="primary">
                      Nilai: {item.submission.score}/{item.maxScore}
                    </Badge>
                  ) : null}
                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/student/courses/${item.courseId}`}>
                      <span>Buka di Workspace</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="line-clamp-2 text-sm text-text-secondary">{item.instructions}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
