'use client';

import * as React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Download,
  FileCheck2,
  FileText,
  Upload,
} from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  apiRequest,
  getSignedDownloadUrl,
  uploadFileViaSignedUrl,
} from '@/lib/api-client';
import { formatDateTimeId } from '@/lib/utils';
import type {
  AssignmentItem,
  CourseItem,
  ExamItem,
  LearningMaterialItem,
} from '@/types/lms';

interface WorkspaceData {
  course: CourseItem;
  access: { accessedAt: string; lastAccessedAt: string };
  materials: LearningMaterialItem[];
  assignments: AssignmentItem[];
  exams: ExamItem[];
  grade: {
    assignmentAverage: string | number | null;
    examAverage: string | number | null;
    kkmSnapshot: number;
  } | null;
}

export default function StudentCourseWorkspacePage() {
  const params = useParams<{ courseId: string }>();
  const courseId = params.courseId;
  const [data, setData] = React.useState<WorkspaceData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [answerMap, setAnswerMap] = React.useState<Record<string, string>>({});
  const [fileMap, setFileMap] = React.useState<Record<string, File | null>>({});
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<WorkspaceData>(`/api/v1/student/courses/${courseId}/workspace`);
      setData(res);
      const initialAnswers: Record<string, string> = {};
      for (const a of res.assignments) {
        if (a.submission?.answerText) initialAnswers[a.id] = a.submission.answerText;
      }
      setAnswerMap(initialAnswers);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuka Course Workspace');
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  async function markMaterialComplete(materialId: string) {
    setBusyId(materialId);
    try {
      await apiRequest(`/api/v1/student/materials/${materialId}/complete`, { method: 'POST' });
      await load();
    } finally {
      setBusyId(null);
    }
  }

  async function downloadMaterialFile(filePath: string) {
    try {
      const url = await getSignedDownloadUrl({
        bucket: 'learning-materials',
        path: filePath,
        courseId,
      });
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunduh file materi');
    }
  }

  async function submitAssignment(assignmentId: string) {
    setBusyId(assignmentId);
    setFeedbackBanner(null);
    try {
      let attachment:
        | { path: string; fileName: string; mimeType: string; fileSize: number }
        | undefined;
      const selectedFile = fileMap[assignmentId];
      if (selectedFile) {
        attachment = await uploadFileViaSignedUrl({
          bucket: 'submission-attachments',
          file: selectedFile,
          courseId,
        });
      }

      await apiRequest(`/api/v1/student/assignments/${assignmentId}/submit`, {
        method: 'POST',
        body: JSON.stringify({
          answerText: answerMap[assignmentId] ?? null,
          attachmentPath: attachment?.path ?? null,
          attachmentName: attachment?.fileName ?? null,
          attachmentMimeType: attachment?.mimeType ?? null,
          attachmentSize: attachment?.fileSize ?? null,
        }),
      });
      setFeedbackBanner('Jawaban tugas berhasil dikirim.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim jawaban tugas');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AppShell
      requiredRole="STUDENT"
      title={data ? data.course.title : 'Course Workspace'}
      breadcrumb="Portal Murid / My Course / Workspace"
    >
      <div className="space-y-6">
        <Link
          href="/student/my-courses"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary hover:text-on-surface"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke My Course</span>
        </Link>

        {feedbackBanner ? (
          <div
            role="status"
            className="rounded-md border border-success-container bg-success-container/60 px-4 py-3 text-sm text-on-success-container"
          >
            {feedbackBanner}
          </div>
        ) : null}

        {loading ? (
          <LoadingState message="Memuat materi, tugas, dan ujian..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => void load()} />
        ) : data ? (
          <>
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs text-secondary">{data.course.subject?.code}</p>
                    <CardTitle className="text-xl">{data.course.title}</CardTitle>
                    <CardDescription>
                      Guru Pengampu: {data.course.teacher?.fullName} &bull;{' '}
                      {data.course.class?.name} &bull; KKM {data.course.kkm}
                    </CardDescription>
                  </div>
                  <div className="flex gap-3 text-xs">
                    <div className="rounded-md border border-outline-variant bg-background px-3 py-2">
                      <span className="text-text-secondary">Rata-rata Tugas: </span>
                      <span className="font-semibold text-on-surface">
                        {data.grade?.assignmentAverage ?? '-'}
                      </span>
                    </div>
                    <div className="rounded-md border border-outline-variant bg-background px-3 py-2">
                      <span className="text-text-secondary">Rata-rata Ujian: </span>
                      <span className="font-semibold text-on-surface">
                        {data.grade?.examAverage ?? '-'}
                      </span>
                    </div>
                  </div>
                </div>
              </CardHeader>
            </Card>

            <Tabs defaultValue="materials" className="space-y-4">
              <TabsList>
                <TabsTrigger value="materials">
                  Materi ({data.materials.length})
                </TabsTrigger>
                <TabsTrigger value="assignments">
                  Tugas ({data.assignments.length})
                </TabsTrigger>
                <TabsTrigger value="exams">Ujian ({data.exams.length})</TabsTrigger>
              </TabsList>

              <TabsContent value="materials" className="space-y-3">
                {data.materials.length === 0 ? (
                  <EmptyState
                    title="Belum Ada Materi"
                    description="Guru pengampu belum mempublikasikan materi pada Course ini."
                  />
                ) : (
                  data.materials.map((mat) => (
                    <Card key={mat.id}>
                      <CardHeader className="flex flex-row items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-primary" aria-hidden="true" />
                            <CardTitle>{mat.title}</CardTitle>
                            {mat.isCompleted ? <Badge variant="success">Selesai</Badge> : null}
                          </div>
                          {mat.description ? (
                            <CardDescription>{mat.description}</CardDescription>
                          ) : null}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {mat.filePath ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => void downloadMaterialFile(mat.filePath!)}
                            >
                              <Download className="h-4 w-4" aria-hidden="true" />
                              <span>{mat.fileName || 'Unduh File'}</span>
                            </Button>
                          ) : null}
                          {!mat.isCompleted ? (
                            <Button
                              size="sm"
                              disabled={busyId === mat.id}
                              onClick={() => void markMaterialComplete(mat.id)}
                            >
                              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                              <span>Tandai Selesai</span>
                            </Button>
                          ) : null}
                        </div>
                      </CardHeader>
                      {mat.content ? (
                        <CardContent>
                          <div className="whitespace-pre-wrap rounded-md bg-background p-4 text-sm text-on-surface">
                            {mat.content}
                          </div>
                        </CardContent>
                      ) : null}
                    </Card>
                  ))
                )}
              </TabsContent>

              <TabsContent value="assignments" className="space-y-4">
                {data.assignments.length === 0 ? (
                  <EmptyState
                    title="Belum Ada Tugas"
                    description="Belum ada tugas yang dipublikasikan untuk Course ini."
                  />
                ) : (
                  data.assignments.map((task) => (
                    <Card key={task.id}>
                      <CardHeader>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <CardTitle className="flex items-center gap-2">
                            <ClipboardList className="h-4 w-4 text-secondary" aria-hidden="true" />
                            <span>{task.title}</span>
                          </CardTitle>
                          <div className="flex items-center gap-2">
                            <Badge variant={task.submission ? 'success' : 'warning'}>
                              {task.submission ? task.submission.status : 'Belum Dikumpulkan'}
                            </Badge>
                            <span className="text-xs text-text-secondary">
                              Batas: {formatDateTimeId(task.dueAt)}
                            </span>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <p className="whitespace-pre-wrap text-sm text-on-surface-subtle">
                          {task.instructions}
                        </p>

                        {task.submission?.isGradePublished ? (
                          <div className="rounded-md border border-success-container bg-success-container/40 p-3 text-sm">
                            <p className="font-semibold text-on-success-container">
                              Nilai: {task.submission.score} / {task.maxScore}
                            </p>
                            {task.submission.feedback ? (
                              <p className="mt-1 text-on-success-container">
                                Catatan Guru: {task.submission.feedback}
                              </p>
                            ) : null}
                          </div>
                        ) : null}

                        <div className="space-y-3 rounded-md border border-outline-variant bg-background p-4">
                          <div className="space-y-1.5">
                            <Label htmlFor={`ans-${task.id}`}>Jawaban Tugas</Label>
                            <Textarea
                              id={`ans-${task.id}`}
                              value={answerMap[task.id] ?? ''}
                              onChange={(e) =>
                                setAnswerMap((prev) => ({ ...prev, [task.id]: e.target.value }))
                              }
                              placeholder="Tulis jawaban atau ringkasan pengerjaan Anda..."
                            />
                          </div>
                          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <input
                              type="file"
                              aria-label={`Unggah lampiran untuk ${task.title}`}
                              onChange={(e) =>
                                setFileMap((prev) => ({
                                  ...prev,
                                  [task.id]: e.target.files?.[0] ?? null,
                                }))
                              }
                              className="text-xs text-text-secondary"
                            />
                            <Button
                              disabled={busyId === task.id}
                              onClick={() => void submitAssignment(task.id)}
                            >
                              <Upload className="h-4 w-4" aria-hidden="true" />
                              <span>
                                {busyId === task.id
                                  ? 'Mengirim...'
                                  : task.submission
                                    ? 'Perbarui Jawaban'
                                    : 'Kumpulkan Tugas'}
                              </span>
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>

              <TabsContent value="exams" className="space-y-4">
                {data.exams.length === 0 ? (
                  <EmptyState
                    title="Belum Ada Ujian"
                    description="Belum ada jadwal ujian pada Course ini."
                  />
                ) : (
                  data.exams.map((exam) => (
                    <Card key={exam.id}>
                      <CardHeader className="flex flex-row items-center justify-between gap-4">
                        <div>
                          <CardTitle className="flex items-center gap-2">
                            <FileCheck2 className="h-4 w-4 text-primary" aria-hidden="true" />
                            <span>{exam.title}</span>
                          </CardTitle>
                          <CardDescription>
                            Jadwal: {formatDateTimeId(exam.startAt)} -{' '}
                            {formatDateTimeId(exam.endAt)} &bull; Durasi {exam.durationMinutes}{' '}
                            menit &bull; {exam._count?.questions ?? 0} soal
                          </CardDescription>
                        </div>
                        {exam.attempt && exam.attempt.status !== 'IN_PROGRESS' ? (
                          <Badge variant="success">
                            Selesai
                            {exam.isScorePublished && exam.attempt.percentageScore !== null
                              ? ` (${exam.attempt.percentageScore})`
                              : ''}
                          </Badge>
                        ) : (
                          <Button asChild>
                            <Link href={`/student/exams/${exam.id}`}>
                              {exam.attempt?.status === 'IN_PROGRESS'
                                ? 'Lanjutkan Ujian'
                                : 'Mulai Ujian'}
                            </Link>
                          </Button>
                        )}
                      </CardHeader>
                    </Card>
                  ))
                )}
              </TabsContent>
            </Tabs>
          </>
        ) : null}
      </div>
    </AppShell>
  );
}
