'use client';

import * as React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { apiRequest } from '@/lib/api-client';
import { formatDateId } from '@/lib/utils';
import type { AcademicYearItem, SemesterItem } from '@/types/lms';

export default function AdminAcademicYearsPage() {
  const [years, setYears] = React.useState<AcademicYearItem[]>([]);
  const [semesters, setSemesters] = React.useState<SemesterItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [yName, setYName] = React.useState('');
  const [yStart, setYStart] = React.useState('');
  const [yEnd, setYEnd] = React.useState('');

  const [sYearId, setSYearId] = React.useState('');
  const [sType, setSType] = React.useState<'GANJIL' | 'GENAP'>('GENAP');
  const [sStart, setSStart] = React.useState('');
  const [sEnd, setSEnd] = React.useState('');

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [yList, sList] = await Promise.all([
        apiRequest<AcademicYearItem[]>('/api/v1/admin/academic-years'),
        apiRequest<SemesterItem[]>('/api/v1/admin/semesters'),
      ]);
      setYears(yList);
      setSemesters(sList);
      if (yList[0] && !sYearId) setSYearId(yList[0].id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat tahun ajaran');
    } finally {
      setLoading(false);
    }
  }, [sYearId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  async function addYear(e: React.FormEvent) {
    e.preventDefault();
    await apiRequest('/api/v1/admin/academic-years', {
      method: 'POST',
      body: JSON.stringify({ name: yName, startDate: yStart, endDate: yEnd, isActive: false }),
    });
    setYName('');
    await load();
  }

  async function activateYear(id: string) {
    await apiRequest(`/api/v1/admin/academic-years/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive: true }),
    });
    await load();
  }

  async function addSemester(e: React.FormEvent) {
    e.preventDefault();
    await apiRequest('/api/v1/admin/semesters', {
      method: 'POST',
      body: JSON.stringify({
        academicYearId: sYearId,
        name: sType,
        startDate: sStart,
        endDate: sEnd,
        isActive: false,
      }),
    });
    await load();
  }

  async function activateSemester(id: string) {
    await apiRequest(`/api/v1/admin/semesters/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive: true }),
    });
    await load();
  }

  return (
    <AppShell
      requiredRole="ADMIN"
      title="Tahun Ajaran & Semester"
      breadcrumb="Portal Admin / Tahun Ajaran"
    >
      {loading ? (
        <LoadingState message="Memuat kalender tahun ajaran..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Tahun Ajaran</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={addYear} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Input
                  placeholder="2027/2028"
                  required
                  value={yName}
                  onChange={(e) => setYName(e.target.value)}
                />
                <Input
                  type="date"
                  required
                  value={yStart}
                  onChange={(e) => setYStart(e.target.value)}
                />
                <Input
                  type="date"
                  required
                  value={yEnd}
                  onChange={(e) => setYEnd(e.target.value)}
                />
                <Button type="submit" className="sm:col-span-3">
                  Tambah Tahun Ajaran
                </Button>
              </form>
              <div className="space-y-2">
                {years.map((y) => (
                  <div
                    key={y.id}
                    className="flex items-center justify-between rounded-md border border-outline-variant p-3"
                  >
                    <div>
                      <p className="font-semibold">{y.name}</p>
                      <p className="text-xs text-text-secondary">
                        {formatDateId(y.startDate)} - {formatDateId(y.endDate)}
                      </p>
                    </div>
                    {y.isActive ? (
                      <Badge variant="success">Aktif</Badge>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => void activateYear(y.id)}>
                        Aktifkan
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Semester</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={addSemester} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Select value={sYearId} onChange={(e) => setSYearId(e.target.value)}>
                  {years.map((y) => (
                    <option key={y.id} value={y.id}>
                      {y.name}
                    </option>
                  ))}
                </Select>
                <Select
                  value={sType}
                  onChange={(e) => setSType(e.target.value as 'GANJIL' | 'GENAP')}
                >
                  <option value="GANJIL">GANJIL</option>
                  <option value="GENAP">GENAP</option>
                </Select>
                <Input
                  type="date"
                  required
                  value={sStart}
                  onChange={(e) => setSStart(e.target.value)}
                />
                <Input
                  type="date"
                  required
                  value={sEnd}
                  onChange={(e) => setSEnd(e.target.value)}
                />
                <Button type="submit" className="sm:col-span-2">
                  Tambah Semester
                </Button>
              </form>
              <div className="space-y-2">
                {semesters.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between rounded-md border border-outline-variant p-3"
                  >
                    <div>
                      <p className="font-semibold">
                        {s.name} ({s.academicYear?.name})
                      </p>
                      <p className="text-xs text-text-secondary">
                        {formatDateId(s.startDate)} - {formatDateId(s.endDate)}
                      </p>
                    </div>
                    {s.isActive ? (
                      <Badge variant="success">Aktif</Badge>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => void activateSemester(s.id)}
                      >
                        Aktifkan
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
