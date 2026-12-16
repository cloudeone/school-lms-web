'use client';

import * as React from 'react';
import { Plus, Search } from 'lucide-react';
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
import type { Role, SchoolClassItem, UserProfile } from '@/types/lms';

export function AdminUsersView({ fixedRole }: { fixedRole?: Role }) {
  const [users, setUsers] = React.useState<UserProfile[]>([]);
  const [classes, setClasses] = React.useState<SchoolClassItem[]>([]);
  const [search, setSearch] = React.useState('');
  const [roleFilter, setRoleFilter] = React.useState<string>(fixedRole ?? '');
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [fullName, setFullName] = React.useState('');
  const [role, setRole] = React.useState<Role>(fixedRole ?? 'STUDENT');
  const [nis, setNis] = React.useState('');
  const [nip, setNip] = React.useState('');
  const [classId, setClassId] = React.useState('');

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (fixedRole || roleFilter) params.set('role', fixedRole ?? roleFilter);
      if (search.trim()) params.set('q', search.trim());
      const [userList, classList] = await Promise.all([
        apiRequest<UserProfile[]>(`/api/v1/admin/users?${params.toString()}`),
        apiRequest<SchoolClassItem[]>('/api/v1/admin/classes'),
      ]);
      setUsers(userList);
      setClasses(classList);
      if (classList[0] && !classId) setClassId(classList[0].id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar pengguna');
    } finally {
      setLoading(false);
    }
  }, [fixedRole, roleFilter, search, classId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    setError(null);
    try {
      await apiRequest('/api/v1/admin/users', {
        method: 'POST',
        body: JSON.stringify({
          email,
          password: password || undefined,
          fullName,
          role: fixedRole ?? role,
          nis: (fixedRole ?? role) === 'STUDENT' ? nis || null : null,
          nip: (fixedRole ?? role) !== 'STUDENT' ? nip || null : null,
          classId: (fixedRole ?? role) === 'STUDENT' ? classId || null : null,
        }),
      });
      setEmail('');
      setPassword('');
      setFullName('');
      setNis('');
      setNip('');
      setNotice('Pengguna baru berhasil ditambahkan.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambahkan pengguna');
    }
  }

  async function toggleStatus(user: UserProfile) {
    const next = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    await apiRequest(`/api/v1/admin/users/${user.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: next }),
    });
    await load();
  }

  const effectiveRole = fixedRole ?? role;

  return (
    <div className="space-y-6">
      {notice ? (
        <div
          role="status"
          className="rounded-md bg-success-container px-4 py-3 text-sm text-on-success-container"
        >
          {notice}
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>
            Tambah{' '}
            {fixedRole === 'STUDENT'
              ? 'Murid'
              : fixedRole === 'TEACHER'
                ? 'Guru'
                : 'Pengguna Baru'}
          </CardTitle>
          <CardDescription>
            Akun dibuat di Supabase Auth dan profil dicatat di server dengan peran tetap.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={createUser} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="u-name">Nama Lengkap</Label>
              <Input
                id="u-name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="u-email">Email</Label>
              <Input
                id="u-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="u-pass">Kata Sandi Awal (opsional, min 8 karakter)</Label>
              <Input
                id="u-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {!fixedRole ? (
              <div className="space-y-1.5">
                <Label htmlFor="u-role">Peran (Role)</Label>
                <Select
                  id="u-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as Role)}
                >
                  <option value="STUDENT">STUDENT</option>
                  <option value="TEACHER">TEACHER</option>
                  <option value="ADMIN">ADMIN</option>
                </Select>
              </div>
            ) : null}

            {effectiveRole === 'STUDENT' ? (
              <>
                <div className="space-y-1.5">
                  <Label htmlFor="u-nis">NIS</Label>
                  <Input id="u-nis" value={nis} onChange={(e) => setNis(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="u-class">Kelas</Label>
                  <Select
                    id="u-class"
                    required
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                  >
                    <option value="">Pilih Kelas</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.major?.code})
                      </option>
                    ))}
                  </Select>
                </div>
              </>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="u-nip">NIP</Label>
                <Input id="u-nip" value={nip} onChange={(e) => setNip(e.target.value)} />
              </div>
            )}

            <div className="flex items-end sm:col-span-2 lg:col-span-3">
              <Button type="submit">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Simpan Pengguna</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
            aria-hidden="true"
          />
          <Input
            aria-label="Cari pengguna"
            placeholder="Cari nama, email, NIS, atau NIP..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        {!fixedRole ? (
          <Select
            aria-label="Filter peran"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="sm:w-48"
          >
            <option value="">Semua Peran</option>
            <option value="ADMIN">ADMIN</option>
            <option value="TEACHER">TEACHER</option>
            <option value="STUDENT">STUDENT</option>
          </Select>
        ) : null}
        <Button variant="outline" onClick={() => void load()}>
          Terapkan Filter
        </Button>
      </div>

      {loading ? (
        <LoadingState message="Memuat daftar pengguna..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : users.length === 0 ? (
        <EmptyState
          title="Belum Ada Data Pengguna"
          description="Tambahkan pengguna baru menggunakan formulir di atas."
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>NIS / NIP</TableHead>
                  <TableHead>Kelas / Jurusan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.fullName}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>
                      <Badge variant="primary">{u.role}</Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{u.nis || u.nip || '-'}</TableCell>
                    <TableCell>
                      {u.class ? `${u.class.name} (${u.major?.code ?? ''})` : '-'}
                    </TableCell>
                    <TableCell>
                      <Badge variant={u.status === 'ACTIVE' ? 'success' : 'danger'}>
                        {u.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button size="sm" variant="outline" onClick={() => void toggleStatus(u)}>
                        {u.status === 'ACTIVE' ? 'Nonaktifkan' : 'Aktifkan'}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
