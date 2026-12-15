'use client';

import * as React from 'react';
import { BookOpen } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { apiRequest } from '@/lib/api-client';
import type { SubjectSummary } from '@/types/lms';

export default function TeacherSubjectsPage() {
  const [subjects, setSubjects] = React.useState<SubjectSummary[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<SubjectSummary[]>('/api/v1/teacher/subjects');
      setSubjects(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat katalog Subject');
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
      title="Katalog Subject"
      breadcrumb="Portal Guru / Katalog Subject"
    >
      {loading ? (
        <LoadingState message="Memuat katalog Subject..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : subjects.length === 0 ? (
        <EmptyState title="Belum Ada Subject" description="Admin belum menambahkan Subject aktif." />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject) => (
            <Card key={subject.id}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-secondary">
                    {subject.code}
                  </span>
                  {subject.isInMyPool ? (
                    <Badge variant="success">Di Pool Anda</Badge>
                  ) : (
                    <Badge variant="default">Katalog</Badge>
                  )}
                </div>
                <CardTitle className="flex items-center gap-2 pt-1">
                  <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>{subject.name}</span>
                </CardTitle>
                <CardDescription>
                  Jurusan: {subject.major?.name ?? 'Umum'} &bull;{' '}
                  {subject._count?.courses ?? 0} Course
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-text-secondary">
                  {subject.description || 'Mata pelajaran induk kurikulum sekolah.'}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
