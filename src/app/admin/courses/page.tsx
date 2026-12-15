'use client';

import * as React from 'react';
import { Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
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
import { apiRequest } from '@/lib/api-client';
import type {
  AcademicYearItem,
  CourseItem,
  SchoolClassItem,
  SemesterItem,
  SubjectSummary,
} from '@/types/lms';

export default function AdminCoursesPage() {
  const [courses, setCourses] = React.useState<CourseItem[]>([]);
  const [subjects, setSubjects] = React.useState<SubjectSummary[]>([]);
  const [classes, setClasses] = React.useState<SchoolClassItem[]>([]);
  const [years, setYears] = React.useState<AcademicYearItem[]>([]);
  const [semesters, setSemesters] = React.useState<SemesterItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);

  const [title, setTitle] = React.useState('');
  const [subjectId, setSubjectId] = React.useState('');
  const [teacherId, setTeacherId] = React.useState('');
  const [classId, setClassId] = React.useState('');
  const [yearId, setYearId] = React.useState('');
  const [semesterId, setSemesterId] = React.useState('');
  const [kkm, setKkm] = React.useState('75');

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cList, sList, clList, yList, semList] = await Promise.all([
        apiRequest<CourseItem[]>('/api/v1/admin/courses'),
        apiRequest<SubjectSummary[]>('/api/v1/admin/subjects'),
        apiRequest<SchoolClassItem[]>('/api/v1/admin/classes'),
        apiRequest<AcademicYearItem[]>('/api/v1/admin/academic-years'),
        apiRequest<SemesterItem[]>('/api/v1/admin/semesters'),
      ]);
      setCourses(cList);
      setSubjects(sList);
      setClasses(clList);
      setYears(yList);
      setSemesters(semList);

      if (sList[0] && !subjectId) {
        setSubjectId(sList[0].id);
        setTeacherId(sList[0].subjectTeachers?.[0]?.teacher.id ?? '');
      }
      if (clList[0] && !classId) setClassId(clList[0].id);
      if (yList[0] && !yearId) setYearId(yList[0].id);
      if (semList[0] && !semesterId) setSemesterId(semList[0].id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar Course');
    } finally {
      setLoading(false);
    }
  }, [subjectId, classId, yearId, semesterId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  const selectedSubject = subjects.find((s) => s.id === subjectId);
  const poolTeachers = selectedSubject?.subjectTeachers ?? [];

  async function createCourse(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    setError(null);
    try {
      await apiRequest('/api/v1/admin/courses', {
        method: 'POST',
        body: JSON.stringify({
          title,
          subjectId,
          teacherId,
          classId,
          academicYearId: yearId,
          semesterId,
          kkm: Number(kkm) || 75,
        }),
      });
      setTitle('');
      setNotice('Course baru berhasil dibuat dan guru pengampu ditugaskan.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat Course');
    }
  }

  return (
    <AppShell
      requiredRole="ADMIN"
      title="Manajemen Course & Penugasan Guru"
      breadcrumb="Portal Admin / Course & Penugasan"
    >
      {loading ? (
        <LoadingState message="Memuat penawaran Course..." />
      ) : (
        <div className="space-y-6">
          {notice ? (
            <div
              role="status"
              className="rounded-md bg-success-container px-4 py-3 text-sm text-on-success-container"
            >
              {notice}
            </div>
          ) : null}
          {error ? <ErrorState message={error} onRetry={() => void load()} /> : null}

          <Card>
            <CardHeader>
              <CardTitle>Buat Course &amp; Tugaskan Guru (1 Guru per Course)</CardTitle>
              <CardDescription>
                Hanya guru yang terdaftar di teacher pool Subject terpilih yang dapat ditugaskan.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={createCourse}
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="c-subject">Subject Induk</Label>
                  <Select
                    id="c-subject"
                    value={subjectId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setSubjectId(id);
                      const sub = subjects.find((s) => s.id === id);
                      setTeacherId(sub?.subjectTeachers?.[0]?.teacher.id ?? '');
                    }}
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code} - {s.name}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="c-teacher">Guru Pengampu (dari Pool)</Label>
                  <Select
                    id="c-teacher"
                    required
                    value={teacherId}
                    onChange={(e) => setTeacherId(e.target.value)}
                  >
                    <option value="">
                      {poolTeachers.length === 0
                        ? 'Belum ada guru di pool Subject ini'
                        : 'Pilih Guru'}
                    </option>
                    {poolTeachers.map((pt) => (
                      <option key={pt.teacher.id} value={pt.teacher.id}>
                        {pt.teacher.fullName}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="c-class">Kelas</Label>
                  <Select
                    id="c-class"
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.major?.code})
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="c-title">Nama Course</Label>
                  <Input
                    id="c-title"
                    placeholder="Pemrograman Web - XI RPL 1"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="c-year">Tahun Ajaran</Label>
                  <Select id="c-year" value={yearId} onChange={(e) => setYearId(e.target.value)}>
                    {years.map((y) => (
                      <option key={y.id} value={y.id}>
                        {y.name}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="c-sem">Semester</Label>
                  <Select
                    id="c-sem"
                    value={semesterId}
                    onChange={(e) => setSemesterId(e.target.value)}
                  >
                    {semesters.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.academicYear?.name})
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="c-kkm">KKM</Label>
                  <Input
                    id="c-kkm"
                    type="number"
                    value={kkm}
                    onChange={(e) => setKkm(e.target.value)}
                  />
                </div>

                <div className="flex items-end sm:col-span-2">
                  <Button type="submit" disabled={!teacherId}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Buat Course</span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Daftar Course Terdaftar ({courses.length})</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {courses.length === 0 ? (
                <div className="p-6">
                  <EmptyState
                    title="Belum Ada Course"
                    description="Buat penawaran Course dari Subject dan guru pool di atas."
                  />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Course</TableHead>
                      <TableHead>Subject</TableHead>
                      <TableHead>Kelas</TableHead>
                      <TableHead>Guru Pengampu</TableHead>
                      <TableHead>Murid</TableHead>
                      <TableHead>KKM</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {courses.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell className="font-medium">{c.title}</TableCell>
                        <TableCell className="font-mono text-xs">{c.subject?.code}</TableCell>
                        <TableCell>{c.class?.name}</TableCell>
                        <TableCell>{c.teacher?.fullName}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{c._count?.studentAccesses ?? 0}</Badge>
                        </TableCell>
                        <TableCell className="font-mono">{c.kkm}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
