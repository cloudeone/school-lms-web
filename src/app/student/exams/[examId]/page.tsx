'use client';

import * as React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Clock, Send } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { apiRequest } from '@/lib/api-client';

interface ExamSessionPayload {
  exam: {
    id: string;
    title: string;
    description: string | null;
    durationMinutes: number;
    startAt: string;
    endAt: string;
  };
  attempt: {
    id: string;
    expiresAt: string;
    status: string;
    answers: Array<{ questionId: string; selectedOptionId: string | null }>;
  };
  questions: Array<{
    id: string;
    questionText: string;
    questionType: string;
    points: number;
    options: Array<{ id: string; label: string; optionText: string }>;
  }>;
}

export default function StudentExamRunnerPage() {
  const params = useParams<{ examId: string }>();
  const examId = params.examId;
  const [session, setSession] = React.useState<ExamSessionPayload | null>(null);
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [remainingSeconds, setRemainingSeconds] = React.useState<number | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [submittedResult, setSubmittedResult] = React.useState<{
    status: string;
    percentageScore: number | string | null;
    isScorePublished: boolean;
  } | null>(null);

  const startExam = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<ExamSessionPayload>(`/api/v1/student/exams/${examId}/start`, {
        method: 'POST',
      });
      setSession(data);
      const map: Record<string, string> = {};
      for (const ans of data.attempt.answers) {
        if (ans.selectedOptionId) map[ans.questionId] = ans.selectedOptionId;
      }
      setAnswers(map);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memulai ujian');
    } finally {
      setLoading(false);
    }
  }, [examId]);

  React.useEffect(() => {
    void startExam();
  }, [startExam]);

  React.useEffect(() => {
    if (!session || submittedResult) return;
    const expiresMs = new Date(session.attempt.expiresAt).getTime();
    const tick = () => {
      const diff = Math.max(0, Math.floor((expiresMs - Date.now()) / 1000));
      setRemainingSeconds(diff);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [session, submittedResult]);

  async function selectOption(questionId: string, selectedOptionId: string) {
    setAnswers((prev) => ({ ...prev, [questionId]: selectedOptionId }));
    try {
      await apiRequest(`/api/v1/student/exams/${examId}/answer`, {
        method: 'POST',
        body: JSON.stringify({ questionId, selectedOptionId }),
      });
    } catch {
      // Final submit sends complete answers map too
    }
  }

  async function submitExam() {
    setSubmitting(true);
    setError(null);
    try {
      const result = await apiRequest<{
        status: string;
        percentageScore: number | string | null;
        isScorePublished: boolean;
      }>(`/api/v1/student/exams/${examId}/submit`, {
        method: 'POST',
        body: JSON.stringify({
          answers: Object.entries(answers).map(([questionId, selectedOptionId]) => ({
            questionId,
            selectedOptionId,
          })),
        }),
      });
      setSubmittedResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengumpulkan ujian');
    } finally {
      setSubmitting(false);
    }
  }

  const mins = remainingSeconds !== null ? Math.floor(remainingSeconds / 60) : 0;
  const secs = remainingSeconds !== null ? remainingSeconds % 60 : 0;

  return (
    <AppShell
      requiredRole="STUDENT"
      title={session ? session.exam.title : 'Pengerjaan Ujian'}
      breadcrumb="Portal Murid / Ujian / Pengerjaan"
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <Link
          href="/student/exams"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary hover:text-on-surface"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Daftar Ujian</span>
        </Link>

        {loading ? (
          <LoadingState message="Menyiapkan lembar soal ujian..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => void startExam()} />
        ) : submittedResult ? (
          <Card>
            <CardHeader>
              <CardTitle>Ujian Berhasil Dikumpulkan</CardTitle>
              <CardDescription>Status: {submittedResult.status}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-on-surface">
                {submittedResult.isScorePublished
                  ? `Skor Anda: ${submittedResult.percentageScore ?? 0}%`
                  : 'Jawaban objektif Anda telah dinilai otomatis oleh sistem. Skor akan tampil setelah dipublikasikan oleh guru.'}
              </p>
              <Button asChild>
                <Link href="/student/exams">Kembali ke Daftar Ujian</Link>
              </Button>
            </CardContent>
          </Card>
        ) : session ? (
          <>
            <Card className="sticky top-20 z-10">
              <CardContent className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div>
                  <p className="font-semibold text-on-surface">{session.exam.title}</p>
                  <p className="text-xs text-text-secondary">
                    Terjawab {Object.keys(answers).length} dari {session.questions.length} soal
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5 rounded-md bg-primary-container px-3 py-1.5 font-mono text-sm font-semibold text-on-primary-container">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
                    </span>
                  </div>
                  <Button disabled={submitting} onClick={() => void submitExam()}>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{submitting ? 'Mengirim...' : 'Kumpulkan Ujian'}</span>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-4">
              {session.questions.map((q, index) => (
                <Card key={q.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-secondary">
                        Soal {index + 1}
                      </span>
                      <span className="text-xs text-text-secondary">{q.points} poin</span>
                    </div>
                    <CardTitle className="pt-1 text-base font-medium">{q.questionText}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {q.options.map((opt) => {
                      const checked = answers[q.id] === opt.id;
                      return (
                        <label
                          key={opt.id}
                          className={`flex min-h-11 items-center gap-3 rounded-md border p-3 text-sm transition-colors ${
                            checked
                              ? 'border-secondary bg-secondary-container/40 text-on-surface'
                              : 'border-outline-variant bg-surface hover:bg-surface-subtle'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`question-${q.id}`}
                            checked={checked}
                            onChange={() => void selectOption(q.id, opt.id)}
                            className="h-4 w-4 accent-secondary"
                          />
                          <span className="font-mono font-semibold text-primary">{opt.label}.</span>
                          <span>{opt.optionText}</span>
                        </label>
                      );
                    })}
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        ) : null}
      </div>
    </AppShell>
  );
}
