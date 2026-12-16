'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { apiRequest } from '@/lib/api-client';
import type { SubjectSummary } from '@/types/lms';

export default function StudentSubjectsPage() {
  const [subjects, setSubjects] = React.useState<SubjectSummary[]>([]);
  const [query, setQuery] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async (search: string) => {
    setLoading(true);
    setError(null);
    try {
      const qs = search ? `?q=${encodeURIComponent(search)}` : '';
      const res = await apiRequest<SubjectSummary[]>(`/api/v1/student/subjects${qs}`);
      setSubjects(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar Subject');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load('');
  }, [load]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    void load(query);
  }

  return (
    <AppShell
      requiredRole="STUDENT"
      title="Daftar Subject Pembelajaran"
      breadcrumb="Portal Murid / Subject"
    >
      <div className="space-y-6">
        <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
              aria-hidden="true"
            />
            <Input
              aria-label="Cari Subject"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama atau kode Subject (contoh: Pemrograman Web)..."
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="navy">
            Cari Subject
          </Button>
        </form>

        {loading ? (
          <LoadingState message="Memuat katalog Subject..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => void load(query)} />
        ) : subjects.length === 0 ? (
          <EmptyState
            title="Subject Tidak Ditemukan"
            description="Belum ada Subject aktif yang cocok dengan pencarian Anda."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {subjects.map((subject) => (
              <Card key={subject.id} className="flex flex-col justify-between">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-secondary">
                      {subject.code}
                    </span>
                    <Badge
                      variant={(subject.availableCourseCount ?? 0) > 0 ? 'secondary' : 'default'}
                    >
                      {subject.availableCourseCount ?? 0} Course Tersedia
                    </Badge>
                  </div>
                  <CardTitle className="flex items-center gap-2 pt-1">
                    <BookOpen className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>{subject.name}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col justify-between gap-4">
                  <p className="text-sm text-text-secondary">
                    {subject.description || 'Mata pelajaran kejuruan terstruktur.'}
                  </p>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-text-secondary">
                      <span>Jurusan: {subject.major?.code ?? 'Umum'}</span>
                      <span>Diakses: {subject.accessedCourseCount ?? 0}</span>
                    </div>
                    <Button className="w-full justify-between" variant="outline" asChild>
                      <Link href={`/student/subjects/${subject.id}`}>
                        <span>Lihat Detail Subject</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
