'use client';

import * as React from 'react';
import Link from 'next/link';
import { FileCheck2 } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { apiRequest } from '@/lib/api-client';
import { formatDateTimeId } from '@/lib/utils';
import type { ExamItem } from '@/types/lms';

export default function StudentExamsPage() {
  const [exams, setExams] = React.useState<ExamItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<ExamItem[]>('/api/v1/student/exams');
      setExams(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar ujian');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  return (
    <AppShell requiredRole="STUDENT" title="Ujian Murid" breadcrumb="Portal Murid / Ujian">
      {loading ? (
        <LoadingState message="Memuat daftar ujian terjadwal..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : exams.length === 0 ? (
        <EmptyState
          title="Belum Ada Ujian"
          description="Jadwal ujian dari Course yang Anda akses akan tampil di halaman ini."
        />
      ) : (
        <div className="space-y-4">
          {exams.map((exam) => {
            const done = exam.attempt && exam.attempt.status !== 'IN_PROGRESS';
            return (
              <Card key={exam.id}>
                <CardHeader className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-medium text-secondary">{exam.course?.title}</p>
                    <CardTitle className="flex items-center gap-2">
                      <FileCheck2 className="h-4 w-4 text-primary" aria-hidden="true" />
                      <span>{exam.title}</span>
                    </CardTitle>
                    <CardDescription>
                      {formatDateTimeId(exam.startAt)} - {formatDateTimeId(exam.endAt)} &bull;{' '}
                      {exam.durationMinutes} menit &bull; {exam._count?.questions ?? 0} soal
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-3">
                    {done ? (
                      <Badge variant="success">
                        Selesai
                        {exam.isScorePublished && exam.attempt?.percentageScore !== null
                          ? ` (${exam.attempt?.percentageScore}%)`
                          : ''}
                      </Badge>
                    ) : (
                      <Button asChild>
                        <Link href={`/student/exams/${exam.id}`}>
                          {exam.attempt?.status === 'IN_PROGRESS'
                            ? 'Lanjutkan Ujian'
                            : 'Kerjakan Ujian'}
                        </Link>
                      </Button>
                    )}
                  </div>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
