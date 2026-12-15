'use client';

import * as React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { apiRequest, uploadFileViaSignedUrl } from '@/lib/api-client';
import { formatDateTimeId } from '@/lib/utils';
import type {
  AssignmentItem,
  CourseItem,
  ExamItem,
  LearningMaterialItem,
} from '@/types/lms';

interface CourseDetailPayload {
  course: CourseItem;
  materials: LearningMaterialItem[];
  assignments: AssignmentItem[];
  exams: ExamItem[];
  enrolledStudents: Array<{
    id: string;
    accessedAt: string;
    student: { id: string; fullName: string; nis: string | null; email: string };
  }>;
}

interface SubmissionRow {
  id: string;
  answerText: string | null;
  status: string;
  score: string | number | null;
  feedback: string | null;
  isGradePublished: boolean;
  submittedAt: string;
  student: { id: string; fullName: string; nis: string | null };
}

interface GradebookRow {
  studentId: string;
  fullName: string;
  nis: string | null;
  assignmentAverage: number | null;
  examAverage: number | null;
  kkm: number;
}

export default function TeacherCourseDetailPage() {
  const params = useParams<{ courseId: string }>();
  const courseId = params.courseId;

  const [data, setData] = React.useState<CourseDetailPayload | null>(null);
  const [gradebook, setGradebook] = React.useState<GradebookRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);

  // Material form
  const [matTitle, setMatTitle] = React.useState('');
  const [matDesc, setMatDesc] = React.useState('');
  const [matContent, setMatContent] = React.useState('');
  const [matStatus, setMatStatus] = React.useState<'DRAFT' | 'PUBLISHED'>('PUBLISHED');
  const [matFile, setMatFile] = React.useState<File | null>(null);

  // Assignment form
  const [taskTitle, setTaskTitle] = React.useState('');
  const [taskInstructions, setTaskInstructions] = React.useState('');
  const [taskDue, setTaskDue] = React.useState('');
  const [taskMaxScore, setTaskMaxScore] = React.useState('100');

  // Submissions inspection
  const [selectedAssignmentId, setSelectedAssignmentId] = React.useState<string | null>(null);
  const [submissions, setSubmissions] = React.useState<SubmissionRow[]>([]);
  const [gradeInputs, setGradeInputs] = React.useState<
    Record<string, { score: string; feedback: string }>
  >({});

  // Exam form
  const [examTitle, setExamTitle] = React.useState('');
  const [examStart, setExamStart] = React.useState('');
  const [examEnd, setExamEnd] = React.useState('');
  const [examDuration, setExamDuration] = React.useState('60');

  // Question builder
  const [selectedExamId, setSelectedExamId] = React.useState<string | null>(null);
  const [examQuestions, setExamQuestions] = React.useState<
    Array<{ id: string; questionText: string; points: number }>
  >([]);
  const [qText, setQText] = React.useState('');
  const [qPoints, setQPoints] = React.useState('20');
  const [optA, setOptA] = React.useState('');
  const [optB, setOptB] = React.useState('');
  const [optC, setOptC] = React.useState('');
  const [optD, setOptD] = React.useState('');
  const [correctLabel, setCorrectLabel] = React.useState<'A' | 'B' | 'C' | 'D'>('A');

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [detail, gb] = await Promise.all([
        apiRequest<CourseDetailPayload>(`/api/v1/teacher/courses/${courseId}`),
        apiRequest<{ rows: GradebookRow[] }>(`/api/v1/teacher/courses/${courseId}/gradebook`),
      ]);
      setData(detail);
      setGradebook(gb.rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat detail Course');
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  async function createMaterial(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    try {
      let fileMeta:
        | { path: string; fileName: string; mimeType: string; fileSize: number }
        | undefined;
      if (matFile) {
        fileMeta = await uploadFileViaSignedUrl({
          bucket: 'learning-materials',
          file: matFile,
          courseId,
        });
      }
      await apiRequest(`/api/v1/teacher/courses/${courseId}/materials`, {
        method: 'POST',
        body: JSON.stringify({
          title: matTitle,
          description: matDesc || null,
          content: matContent || null,
          filePath: fileMeta?.path ?? null,
          fileName: fileMeta?.fileName ?? null,
          fileMimeType: fileMeta?.mimeType ?? null,
          fileSize: fileMeta?.fileSize ?? null,
          status: matStatus,
        }),
      });
      setMatTitle('');
      setMatDesc('');
      setMatContent('');
      setMatFile(null);
      setNotice('Materi berhasil ditambahkan.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambahkan materi');
    }
  }

  async function toggleMaterialStatus(mat: LearningMaterialItem) {
    const next = mat.status === 'PUBLISHED' ? 'ARCHIVED' : 'PUBLISHED';
    await apiRequest(`/api/v1/teacher/courses/${courseId}/materials/${mat.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: next }),
    });
    await load();
  }

  async function deleteMaterial(materialId: string) {
    await apiRequest(`/api/v1/teacher/courses/${courseId}/materials/${materialId}`, {
      method: 'DELETE',
    });
    await load();
  }

  async function createAssignment(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    try {
      await apiRequest(`/api/v1/teacher/courses/${courseId}/assignments`, {
        method: 'POST',
        body: JSON.stringify({
          title: taskTitle,
          instructions: taskInstructions,
          dueAt: new Date(taskDue).toISOString(),
          maxScore: Number(taskMaxScore) || 100,
          status: 'PUBLISHED',
        }),
      });
      setTaskTitle('');
      setTaskInstructions('');
      setTaskDue('');
      setNotice('Tugas berhasil dibuat dan dipublikasikan.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat tugas');
    }
  }

  async function openSubmissions(assignmentId: string) {
    setSelectedAssignmentId(assignmentId);
    const res = await apiRequest<{ submissions: SubmissionRow[] }>(
      `/api/v1/teacher/assignments/${assignmentId}/submissions`,
    );
    setSubmissions(res.submissions);
    const initial: Record<string, { score: string; feedback: string }> = {};
    for (const s of res.submissions) {
      initial[s.id] = {
        score: s.score !== null ? String(s.score) : '',
        feedback: s.feedback ?? '',
      };
    }
    setGradeInputs(initial);
  }

  async function saveSubmissionGrade(submissionId: string) {
    const entry = gradeInputs[submissionId];
    if (!entry) return;
    await apiRequest(`/api/v1/teacher/submissions/${submissionId}/grade`, {
      method: 'PATCH',
      body: JSON.stringify({
        score: Number(entry.score),
        feedback: entry.feedback || null,
        isGradePublished: true,
      }),
    });
    setNotice('Nilai tugas disimpan dan dipublikasikan.');
    if (selectedAssignmentId) await openSubmissions(selectedAssignmentId);
    await load();
  }

  async function createExam(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    try {
      await apiRequest(`/api/v1/teacher/courses/${courseId}/exams`, {
        method: 'POST',
        body: JSON.stringify({
          title: examTitle,
          startAt: new Date(examStart).toISOString(),
          endAt: new Date(examEnd).toISOString(),
          durationMinutes: Number(examDuration) || 60,
          status: 'PUBLISHED',
        }),
      });
      setExamTitle('');
      setExamStart('');
      setExamEnd('');
      setNotice('Jadwal ujian berhasil dibuat.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat ujian');
    }
  }

  async function loadExamQuestions(examId: string) {
    setSelectedExamId(examId);
    const res = await apiRequest<{
      questions: Array<{ id: string; questionText: string; points: number }>;
    }>(`/api/v1/teacher/exams/${examId}`);
    setExamQuestions(res.questions);
  }

  async function addQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedExamId) return;
    await apiRequest(`/api/v1/teacher/exams/${selectedExamId}/questions`, {
      method: 'POST',
      body: JSON.stringify({
        questionText: qText,
        questionType: 'MULTIPLE_CHOICE',
        points: Number(qPoints) || 20,
        orderIndex: examQuestions.length,
        options: [
          { label: 'A', optionText: optA, isCorrect: correctLabel === 'A' },
          { label: 'B', optionText: optB, isCorrect: correctLabel === 'B' },
          { label: 'C', optionText: optC, isCorrect: correctLabel === 'C' },
          { label: 'D', optionText: optD, isCorrect: correctLabel === 'D' },
        ],
      }),
    });
    setQText('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    await loadExamQuestions(selectedExamId);
    await load();
  }

  async function toggleExamScorePublish(exam: ExamItem) {
    await apiRequest(`/api/v1/teacher/exams/${exam.id}/publish-scores`, {
      method: 'PATCH',
      body: JSON.stringify({ isScorePublished: !exam.isScorePublished }),
    });
    await load();
  }

  return (
    <AppShell
      requiredRole="TEACHER"
      title={data ? data.course.title : 'Detail Course'}
      breadcrumb="Portal Guru / Course Saya / Detail"
    >
      <div className="space-y-6">
        <Link
          href="/teacher/courses"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary hover:text-on-surface"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Course Saya</span>
        </Link>

        {notice ? (
          <div
            role="status"
            className="rounded-md bg-success-container px-4 py-3 text-sm text-on-success-container"
          >
            {notice}
          </div>
        ) : null}

        {loading ? (
          <LoadingState message="Memuat workspace pengelolaan Course..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => void load()} />
        ) : data ? (
          <Tabs defaultValue="materials" className="space-y-4">
            <TabsList>
              <TabsTrigger value="materials">Materi ({data.materials.length})</TabsTrigger>
              <TabsTrigger value="assignments">Tugas ({data.assignments.length})</TabsTrigger>
              <TabsTrigger value="exams">Ujian ({data.exams.length})</TabsTrigger>
              <TabsTrigger value="gradebook">Buku Nilai ({gradebook.length})</TabsTrigger>
              <TabsTrigger value="students">Murid ({data.enrolledStudents.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="materials" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Tambah Materi Baru</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={createMaterial} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="mat-title">Judul Materi</Label>
                        <Input
                          id="mat-title"
                          required
                          value={matTitle}
                          onChange={(e) => setMatTitle(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="mat-status">Status Publikasi</Label>
                        <Select
                          id="mat-status"
                          value={matStatus}
                          onChange={(e) => setMatStatus(e.target.value as 'DRAFT' | 'PUBLISHED')}
                        >
                          <option value="PUBLISHED">PUBLISHED</option>
                          <option value="DRAFT">DRAFT</option>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="mat-desc">Deskripsi Singkat</Label>
                      <Input
                        id="mat-desc"
                        value={matDesc}
                        onChange={(e) => setMatDesc(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="mat-content">Isi Materi</Label>
                      <Textarea
                        id="mat-content"
                        value={matContent}
                        onChange={(e) => setMatContent(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="mat-file">Lampiran File (PDF/PPTX/DOCX/ZIP, maks 15 MB)</Label>
                      <Input
                        id="mat-file"
                        type="file"
                        onChange={(e) => setMatFile(e.target.files?.[0] ?? null)}
                      />
                    </div>
                    <Button type="submit">
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Simpan Materi</span>
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <div className="space-y-3">
                {data.materials.length === 0 ? (
                  <EmptyState
                    title="Belum Ada Materi"
                    description="Gunakan formulir di atas untuk menambahkan materi pertama."
                  />
                ) : (
                  data.materials.map((m) => (
                    <Card key={m.id}>
                      <CardHeader className="flex flex-row items-center justify-between gap-4">
                        <div>
                          <CardTitle>{m.title}</CardTitle>
                          <CardDescription>{m.description || 'Tanpa deskripsi'}</CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={m.status === 'PUBLISHED' ? 'success' : 'default'}>
                            {m.status}
                          </Badge>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => void toggleMaterialStatus(m)}
                          >
                            {m.status === 'PUBLISHED' ? 'Arsipkan' : 'Publikasikan'}
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Hapus ${m.title}`}
                            onClick={() => void deleteMaterial(m.id)}
                          >
                            <Trash2 className="h-4 w-4 text-danger" aria-hidden="true" />
                          </Button>
                        </div>
                      </CardHeader>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>

            <TabsContent value="assignments" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Buat Tugas Baru</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={createAssignment} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="space-y-1.5 sm:col-span-2">
                        <Label htmlFor="task-title">Judul Tugas</Label>
                        <Input
                          id="task-title"
                          required
                          value={taskTitle}
                          onChange={(e) => setTaskTitle(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="task-max">Skor Maksimal</Label>
                        <Input
                          id="task-max"
                          type="number"
                          value={taskMaxScore}
                          onChange={(e) => setTaskMaxScore(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="task-due">Batas Waktu (Deadline)</Label>
                      <Input
                        id="task-due"
                        type="datetime-local"
                        required
                        value={taskDue}
                        onChange={(e) => setTaskDue(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="task-inst">Instruksi Tugas</Label>
                      <Textarea
                        id="task-inst"
                        required
                        value={taskInstructions}
                        onChange={(e) => setTaskInstructions(e.target.value)}
                      />
                    </div>
                    <Button type="submit">Publikasikan Tugas</Button>
                  </form>
                </CardContent>
              </Card>

              <div className="space-y-3">
                {data.assignments.map((a) => (
                  <Card key={a.id}>
                    <CardHeader className="flex flex-row items-center justify-between gap-4">
                      <div>
                        <CardTitle>{a.title}</CardTitle>
                        <CardDescription>
                          Deadline: {formatDateTimeId(a.dueAt)} &bull;{' '}
                          {a._count?.submissions ?? 0} pengumpulan
                        </CardDescription>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => void openSubmissions(a.id)}>
                        Periksa Pengumpulan
                      </Button>
                    </CardHeader>
                  </Card>
                ))}
              </div>

              {selectedAssignmentId ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Daftar Pengumpulan &amp; Penilaian</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {submissions.length === 0 ? (
                      <p className="text-sm text-text-secondary">Belum ada murid mengumpulkan tugas.</p>
                    ) : (
                      submissions.map((sub) => (
                        <div
                          key={sub.id}
                          className="space-y-3 rounded-md border border-outline-variant p-4"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-semibold">{sub.student.fullName}</p>
                              <p className="text-xs text-text-secondary">
                                Dikirim: {formatDateTimeId(sub.submittedAt)} &bull; {sub.status}
                              </p>
                            </div>
                            <Badge variant={sub.isGradePublished ? 'success' : 'warning'}>
                              {sub.isGradePublished ? 'Nilai Terbit' : 'Belum Dinilai'}
                            </Badge>
                          </div>
                          {sub.answerText ? (
                            <p className="rounded bg-background p-3 text-sm">{sub.answerText}</p>
                          ) : null}
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <Input
                              type="number"
                              placeholder="Nilai (0-100)"
                              aria-label={`Nilai untuk ${sub.student.fullName}`}
                              value={gradeInputs[sub.id]?.score ?? ''}
                              onChange={(e) =>
                                setGradeInputs((prev) => ({
                                  ...prev,
                                  [sub.id]: {
                                    score: e.target.value,
                                    feedback: prev[sub.id]?.feedback ?? '',
                                  },
                                }))
                              }
                            />
                            <Input
                              placeholder="Feedback guru"
                              aria-label={`Feedback untuk ${sub.student.fullName}`}
                              value={gradeInputs[sub.id]?.feedback ?? ''}
                              onChange={(e) =>
                                setGradeInputs((prev) => ({
                                  ...prev,
                                  [sub.id]: {
                                    score: prev[sub.id]?.score ?? '',
                                    feedback: e.target.value,
                                  },
                                }))
                              }
                            />
                            <Button onClick={() => void saveSubmissionGrade(sub.id)}>
                              Simpan &amp; Terbitkan Nilai
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              ) : null}
            </TabsContent>

            <TabsContent value="exams" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Buat Ujian Baru</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={createExam} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="ex-title">Judul Ujian</Label>
                      <Input
                        id="ex-title"
                        required
                        value={examTitle}
                        onChange={(e) => setExamTitle(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="ex-start">Mulai</Label>
                      <Input
                        id="ex-start"
                        type="datetime-local"
                        required
                        value={examStart}
                        onChange={(e) => setExamStart(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="ex-end">Selesai</Label>
                      <Input
                        id="ex-end"
                        type="datetime-local"
                        required
                        value={examEnd}
                        onChange={(e) => setExamEnd(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="ex-dur">Durasi (menit)</Label>
                      <Input
                        id="ex-dur"
                        type="number"
                        value={examDuration}
                        onChange={(e) => setExamDuration(e.target.value)}
                      />
                    </div>
                    <div className="flex items-end">
                      <Button type="submit">Buat Jadwal Ujian</Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              <div className="space-y-3">
                {data.exams.map((ex) => (
                  <Card key={ex.id}>
                    <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div>
                        <CardTitle>{ex.title}</CardTitle>
                        <CardDescription>
                          {formatDateTimeId(ex.startAt)} - {formatDateTimeId(ex.endAt)} &bull;{' '}
                          {ex._count?.questions ?? 0} soal
                        </CardDescription>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => void loadExamQuestions(ex.id)}
                        >
                          Kelola Soal
                        </Button>
                        <Button
                          size="sm"
                          variant={ex.isScorePublished ? 'subtle' : 'primary'}
                          onClick={() => void toggleExamScorePublish(ex)}
                        >
                          {ex.isScorePublished ? 'Sembunyikan Skor' : 'Terbitkan Skor'}
                        </Button>
                      </div>
                    </CardHeader>
                  </Card>
                ))}
              </div>

              {selectedExamId ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Tambah Soal Pilihan Ganda ({examQuestions.length} soal)</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <form onSubmit={addQuestion} className="space-y-3">
                      <div className="space-y-1.5">
                        <Label htmlFor="q-text">Pertanyaan</Label>
                        <Textarea
                          id="q-text"
                          required
                          value={qText}
                          onChange={(e) => setQText(e.target.value)}
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Input
                          placeholder="Opsi A"
                          required
                          value={optA}
                          onChange={(e) => setOptA(e.target.value)}
                        />
                        <Input
                          placeholder="Opsi B"
                          required
                          value={optB}
                          onChange={(e) => setOptB(e.target.value)}
                        />
                        <Input
                          placeholder="Opsi C"
                          required
                          value={optC}
                          onChange={(e) => setOptC(e.target.value)}
                        />
                        <Input
                          placeholder="Opsi D"
                          required
                          value={optD}
                          onChange={(e) => setOptD(e.target.value)}
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <Select
                          aria-label="Kunci Jawaban"
                          value={correctLabel}
                          onChange={(e) =>
                            setCorrectLabel(e.target.value as 'A' | 'B' | 'C' | 'D')
                          }
                        >
                          <option value="A">Kunci: A</option>
                          <option value="B">Kunci: B</option>
                          <option value="C">Kunci: C</option>
                          <option value="D">Kunci: D</option>
                        </Select>
                        <Input
                          type="number"
                          placeholder="Poin"
                          value={qPoints}
                          onChange={(e) => setQPoints(e.target.value)}
                        />
                        <Button type="submit">Tambah Soal</Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              ) : null}
            </TabsContent>

            <TabsContent value="gradebook">
              <Card>
                <CardHeader>
                  <CardTitle>Buku Nilai Course (KKM {data.course.kkm})</CardTitle>
                  <CardDescription>
                    Rata-rata Tugas dan Rata-rata Ujian disimpan dan ditampilkan terpisah.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  {gradebook.length === 0 ? (
                    <div className="p-6">
                      <EmptyState
                        title="Belum Ada Murid Mengakses Course"
                        description="Nilai akan muncul setelah murid mengakses Course dan mendapat penilaian."
                      />
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>NIS</TableHead>
                          <TableHead>Nama Murid</TableHead>
                          <TableHead>Rata-rata Tugas</TableHead>
                          <TableHead>Rata-rata Ujian</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {gradebook.map((row) => (
                          <TableRow key={row.studentId}>
                            <TableCell className="font-mono text-xs">{row.nis ?? '-'}</TableCell>
                            <TableCell className="font-medium">{row.fullName}</TableCell>
                            <TableCell>{row.assignmentAverage ?? '-'}</TableCell>
                            <TableCell>{row.examAverage ?? '-'}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="students">
              <Card>
                <CardHeader>
                  <CardTitle>Daftar Murid Mengakses Course</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  {data.enrolledStudents.length === 0 ? (
                    <div className="p-6">
                      <EmptyState
                        title="Belum Ada Murid Terdaftar"
                        description="Murid yang menekan Access Course akan tampil di daftar ini."
                      />
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>NIS</TableHead>
                          <TableHead>Nama</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Tanggal Akses</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data.enrolledStudents.map((e) => (
                          <TableRow key={e.id}>
                            <TableCell className="font-mono text-xs">
                              {e.student.nis ?? '-'}
                            </TableCell>
                            <TableCell className="font-medium">{e.student.fullName}</TableCell>
                            <TableCell>{e.student.email}</TableCell>
                            <TableCell>{formatDateTimeId(e.accessedAt)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        ) : null}
      </div>
    </AppShell>
  );
}
