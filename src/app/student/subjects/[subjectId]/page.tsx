'use client';

import * as React from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle2, LockOpen, Users } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { apiRequest } from '@/lib/api-client';
import type { CourseItem, SubjectSummary } from '@/types/lms';

interface SubjectDetailPayload {
  subject: SubjectSummary;
  availableCourses: CourseItem[];
}

export default function StudentSubjectDetailPage() {
  const params = useParams<{ subjectId: string }>();
  const router = useRouter();
  const subjectId = params.subjectId;
  const [data, setData] = React.useState<SubjectDetailPayload | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [submittingId, setSubmittingId] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<SubjectDetailPayload>(`/api/v1/student/subjects/${subjectId}`);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat detail Subject');
    } finally {
      setLoading(false);
    }
  }, [subjectId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  async function handleAccessCourse(courseId: string) {
    setSubmittingId(courseId);
    setError(null);
    try {
      await apiRequest(`/api/v1/student/courses/${courseId}/access`, { method: 'POST' });
      router.push(`/student/courses/${courseId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengakses Course');
    } finally {
      setSubmittingId(null);
    }
  }

  return (
    <AppShell
      requiredRole="STUDENT"
      title={data ? `Detail Subject: ${data.subject.name}` : 'Detail Subject'}
      breadcrumb="Portal Murid / Subject / Detail"
    >
      <div className="space-y-6">
        <Link
          href="/student/subjects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary hover:text-on-surface"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Daftar Subject</span>
        </Link>

        {loading ? (
          <LoadingState message="Memuat detail Subject dan Course tersedia..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => void load()} />
        ) : data ? (
          <>
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-secondary">
                    {data.subject.code}
                  </span>
                  {data.subject.major ? (
                    <Badge variant="primary">{data.subject.major.name}</Badge>
                  ) : null}
                </div>
                <CardTitle className="text-xl">{data.subject.name}</CardTitle>
                <CardDescription>
                  {data.subject.description || 'Mata pelajaran kejuruan aktif.'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-xs text-text-secondary">
                  <Users className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>
                    Guru Pengampu di Pool:{' '}
                    {data.subject.subjectTeachers?.length
                      ? data.subject.subjectTeachers.map((t) => t.teacher.fullName).join(', ')
                      : 'Belum ada guru terdaftar'}
                  </span>
                </div>
              </CardContent>
            </Card>

            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-on-surface">
                  Course Tersedia untuk Kelas Anda
                </h2>
                <p className="text-sm text-text-secondary">
                  Course di bawah sudah disesuaikan dengan kelas dan jurusan Anda. Klik{' '}
                  <strong>Access Course</strong> untuk memasukkannya ke My Course.
                </p>
              </div>

              {data.availableCourses.length === 0 ? (
                <EmptyState
                  title="Belum Ada Course untuk Kelas Anda"
                  description="Subject ini belum memiliki penawaran Course aktif yang sesuai dengan kelas dan jurusan Anda."
                />
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {data.availableCourses.map((course) => (
                    <Card key={course.id}>
                      <CardHeader>
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant={course.hasAccess ? 'success' : 'secondary'}>
                            {course.hasAccess ? 'Sudah di My Course' : 'Available Course'}
                          </Badge>
                          <span className="font-mono text-xs text-text-secondary">
                            KKM {course.kkm}
                          </span>
                        </div>
                        <CardTitle className="pt-1">{course.title}</CardTitle>
                        <CardDescription>
                          Guru: {course.teacher?.fullName} &bull; {course.class?.name} &bull;{' '}
                          {course.semester?.name} {course.academicYear?.name}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-3 gap-2 rounded-md border border-outline-variant bg-background p-3 text-center text-xs">
                          <div>
                            <p className="text-text-secondary">Materi</p>
                            <p className="font-semibold text-on-surface">
                              {course._count?.materials ?? 0}
                            </p>
                          </div>
                          <div>
                            <p className="text-text-secondary">Tugas</p>
                            <p className="font-semibold text-on-surface">
                              {course._count?.assignments ?? 0}
                            </p>
                          </div>
                          <div>
                            <p className="text-text-secondary">Ujian</p>
                            <p className="font-semibold text-on-surface">
                              {course._count?.exams ?? 0}
                            </p>
                          </div>
                        </div>

                        {course.hasAccess ? (
                          <Button className="w-full" variant="navy" asChild>
                            <Link href={`/student/courses/${course.id}`}>
                              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                              <span>Buka Course Workspace</span>
                              <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </Link>
                          </Button>
                        ) : (
                          <Button
                            className="w-full"
                            disabled={submittingId === course.id}
                            onClick={() => void handleAccessCourse(course.id)}
                          >
                            <LockOpen className="h-4 w-4" aria-hidden="true" />
                            <span>
                              {submittingId === course.id ? 'Memproses...' : 'Access Course'}
                            </span>
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : null}
      </div>
    </AppShell>
  );
}
