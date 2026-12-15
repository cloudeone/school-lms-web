'use client';

import * as React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { apiRequest } from '@/lib/api-client';
import type { MajorItem, SubjectSummary, UserProfile } from '@/types/lms';

export default function AdminSubjectsPage() {
  const [subjects, setSubjects] = React.useState<SubjectSummary[]>([]);
  const [majors, setMajors] = React.useState<MajorItem[]>([]);
  const [teachers, setTeachers] = React.useState<UserProfile[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [code, setCode] = React.useState('');
  const [name, setName] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [majorId, setMajorId] = React.useState('');
  const [poolTeacherPick, setPoolTeacherPick] = React.useState<Record<string, string>>({});

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [sList, mList, tList] = await Promise.all([
        apiRequest<SubjectSummary[]>('/api/v1/admin/subjects'),
        apiRequest<MajorItem[]>('/api/v1/admin/majors'),
        apiRequest<UserProfile[]>('/api/v1/admin/users?role=TEACHER'),
      ]);
      setSubjects(sList);
      setMajors(mList);
      setTeachers(tList);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat Subject dan teacher pool');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  async function addSubject(e: React.FormEvent) {
    e.preventDefault();
    await apiRequest('/api/v1/admin/subjects', {
      method: 'POST',
      body: JSON.stringify({
        code,
        name,
        description: description || null,
        majorId: majorId || null,
      }),
    });
    setCode('');
    setName('');
    setDescription('');
    await load();
  }

  async function addTeacherToPool(subjectId: string) {
    const teacherId = poolTeacherPick[subjectId] ?? teachers[0]?.id;
    if (!teacherId) return;
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/subjects/${subjectId}/teachers`, {
        method: 'POST',
        body: JSON.stringify({ teacherId }),
      });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambah guru ke teacher pool');
    }
  }

  async function removeTeacherFromPool(subjectId: string, teacherId: string) {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/subjects/${subjectId}/teachers/${teacherId}`, {
        method: 'DELETE',
      });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus guru dari pool');
    }
  }

  return (
    <AppShell
      requiredRole="ADMIN"
      title="Manajemen Subject & Teacher Pool"
      breadcrumb="Portal Admin / Subject & Pool"
    >
      {loading ? (
        <LoadingState message="Memuat katalog Subject dan teacher pool..." />
      ) : (
        <div className="space-y-6">
          {error ? <ErrorState message={error} onRetry={() => void load()} /> : null}

          <Card>
            <CardHeader>
              <CardTitle>Tambah Subject Baru</CardTitle>
              <CardDescription>
                Subject adalah master katalog mata pelajaran. Guru wajib masuk ke teacher pool
                Subject sebelum ditugaskan pada Course.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={addSubject} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-1.5">
                  <Label htmlFor="s-code">Kode Subject</Label>
                  <Input
                    id="s-code"
                    placeholder="PW-XI"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="s-name">Nama Subject</Label>
                  <Input
                    id="s-name"
                    placeholder="Pemrograman Web"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="s-major">Jurusan (opsional)</Label>
                  <Select
                    id="s-major"
                    value={majorId}
                    onChange={(e) => setMajorId(e.target.value)}
                  >
                    <option value="">Umum / Semua Jurusan</option>
                    {majors.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.code} - {m.name}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="s-desc">Deskripsi</Label>
                  <Input
                    id="s-desc"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-4">
                  <Button type="submit">
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Simpan Subject</span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {subjects.map((sub) => (
              <Card key={sub.id}>
                <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-secondary">
                        {sub.code}
                      </span>
                      <Badge variant="primary">{sub.major?.code ?? 'Umum'}</Badge>
                      <Badge variant="default">{sub._count?.courses ?? 0} Course</Badge>
                    </div>
                    <CardTitle className="pt-1">{sub.name}</CardTitle>
                    <CardDescription>{sub.description || '-'}</CardDescription>
                  </div>

                  <div className="flex items-center gap-2">
                    <Select
                      aria-label={`Pilih guru untuk ${sub.name}`}
                      value={poolTeacherPick[sub.id] ?? teachers[0]?.id ?? ''}
                      onChange={(e) =>
                        setPoolTeacherPick((prev) => ({ ...prev, [sub.id]: e.target.value }))
                      }
                      className="w-56"
                    >
                      {teachers.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.fullName}
                        </option>
                      ))}
                    </Select>
                    <Button size="sm" onClick={() => void addTeacherToPool(sub.id)}>
                      Tambah ke Pool
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                    Teacher Pool ({sub.subjectTeachers?.length ?? 0} guru)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(sub.subjectTeachers ?? []).length === 0 ? (
                      <p className="text-sm text-text-secondary">
                        Belum ada guru terdaftar di pool Subject ini.
                      </p>
                    ) : (
                      sub.subjectTeachers?.map((st) => (
                        <div
                          key={st.teacher.id}
                          className="inline-flex items-center gap-2 rounded-md border border-outline-variant bg-background px-3 py-1.5 text-sm"
                        >
                          <span>{st.teacher.fullName}</span>
                          <button
                            type="button"
                            aria-label={`Keluarkan ${st.teacher.fullName} dari pool`}
                            onClick={() => void removeTeacherFromPool(sub.id, st.teacher.id)}
                            className="text-text-secondary hover:text-danger"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </AppShell>
  );
}
