'use client';

import * as React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ErrorState, LoadingState } from '@/components/ui/states';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { apiRequest } from '@/lib/api-client';
import type { AcademicYearItem, MajorItem, SchoolClassItem } from '@/types/lms';

export default function AdminMajorsClassesPage() {
  const [majors, setMajors] = React.useState<MajorItem[]>([]);
  const [classes, setClasses] = React.useState<SchoolClassItem[]>([]);
  const [years, setYears] = React.useState<AcademicYearItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [mCode, setMCode] = React.useState('');
  const [mName, setMName] = React.useState('');
  const [cName, setCName] = React.useState('');
  const [cGrade, setCGrade] = React.useState('11');
  const [cMajorId, setCMajorId] = React.useState('');
  const [cYearId, setCYearId] = React.useState('');

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [mList, cList, yList] = await Promise.all([
        apiRequest<MajorItem[]>('/api/v1/admin/majors'),
        apiRequest<SchoolClassItem[]>('/api/v1/admin/classes'),
        apiRequest<AcademicYearItem[]>('/api/v1/admin/academic-years'),
      ]);
      setMajors(mList);
      setClasses(cList);
      setYears(yList);
      if (mList[0] && !cMajorId) setCMajorId(mList[0].id);
      if (yList[0] && !cYearId) setCYearId(yList[0].id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat jurusan dan kelas');
    } finally {
      setLoading(false);
    }
  }, [cMajorId, cYearId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  async function addMajor(e: React.FormEvent) {
    e.preventDefault();
    await apiRequest('/api/v1/admin/majors', {
      method: 'POST',
      body: JSON.stringify({ code: mCode, name: mName }),
    });
    setMCode('');
    setMName('');
    await load();
  }

  async function addClass(e: React.FormEvent) {
    e.preventDefault();
    await apiRequest('/api/v1/admin/classes', {
      method: 'POST',
      body: JSON.stringify({
        name: cName,
        gradeLevel: Number(cGrade),
        majorId: cMajorId,
        academicYearId: cYearId,
      }),
    });
    setCName('');
    await load();
  }

  return (
    <AppShell
      requiredRole="ADMIN"
      title="Jurusan & Kelas"
      breadcrumb="Portal Admin / Jurusan & Kelas"
    >
      {loading ? (
        <LoadingState message="Memuat data jurusan dan kelas..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Daftar Jurusan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={addMajor} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Input
                  placeholder="Kode (RPL)"
                  required
                  value={mCode}
                  onChange={(e) => setMCode(e.target.value)}
                />
                <Input
                  placeholder="Nama Jurusan"
                  required
                  value={mName}
                  onChange={(e) => setMName(e.target.value)}
                />
                <Button type="submit">Tambah Jurusan</Button>
              </form>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Kode</TableHead>
                    <TableHead>Nama</TableHead>
                    <TableHead>Kelas</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {majors.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell className="font-mono font-semibold">{m.code}</TableCell>
                      <TableCell>{m.name}</TableCell>
                      <TableCell>{m._count?.classes ?? 0}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Daftar Kelas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={addClass} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <Label htmlFor="cls-name">Nama Kelas</Label>
                  <Input
                    id="cls-name"
                    placeholder="XI RPL 3"
                    required
                    value={cName}
                    onChange={(e) => setCName(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="cls-grade">Tingkat</Label>
                  <Select
                    id="cls-grade"
                    value={cGrade}
                    onChange={(e) => setCGrade(e.target.value)}
                  >
                    <option value="10">10 (X)</option>
                    <option value="11">11 (XI)</option>
                    <option value="12">12 (XII)</option>
                  </Select>
                </div>
                <Select
                  aria-label="Jurusan"
                  value={cMajorId}
                  onChange={(e) => setCMajorId(e.target.value)}
                >
                  {majors.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.code} - {m.name}
                    </option>
                  ))}
                </Select>
                <Select
                  aria-label="Tahun Ajaran"
                  value={cYearId}
                  onChange={(e) => setCYearId(e.target.value)}
                >
                  {years.map((y) => (
                    <option key={y.id} value={y.id}>
                      {y.name}
                    </option>
                  ))}
                </Select>
                <Button type="submit" className="sm:col-span-2">
                  Tambah Kelas
                </Button>
              </form>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Kelas</TableHead>
                    <TableHead>Jurusan</TableHead>
                    <TableHead>Murid</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {classes.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-medium">{c.name}</TableCell>
                      <TableCell>{c.major?.code}</TableCell>
                      <TableCell>{c._count?.students ?? 0}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
