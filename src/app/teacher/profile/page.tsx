'use client';

import * as React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/auth/auth-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { apiRequest, uploadFileViaSignedUrl } from '@/lib/api-client';

export default function TeacherProfilePage() {
  const { user, refreshProfile } = useAuth();
  const [phone, setPhone] = React.useState(user?.phone ?? '');
  const [avatarFile, setAvatarFile] = React.useState<File | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    setPhone(user?.phone ?? '');
  }, [user]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      let avatarPath = user?.avatarPath ?? null;
      if (avatarFile) {
        const uploaded = await uploadFileViaSignedUrl({
          bucket: 'profile-images',
          file: avatarFile,
        });
        avatarPath = uploaded.path;
      }
      await apiRequest('/api/v1/auth/me', {
        method: 'PATCH',
        body: JSON.stringify({ phone: phone || null, avatarPath }),
      });
      await refreshProfile();
      setMessage('Profil guru berhasil diperbarui.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell requiredRole="TEACHER" title="Profil Guru" breadcrumb="Portal Guru / Profil">
      <div className="mx-auto max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>{user?.fullName}</CardTitle>
            <CardDescription>
              {user?.email} &bull; NIP: {user?.nip ?? '-'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {message ? (
              <div
                role="status"
                className="mb-4 rounded-md bg-success-container px-3.5 py-2.5 text-sm text-on-success-container"
              >
                {message}
              </div>
            ) : null}
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="teacher-phone">Nomor Telepon</Label>
                <Input
                  id="teacher-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="teacher-avatar">Foto Profil</Label>
                <Input
                  id="teacher-avatar"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => setAvatarFile(e.target.files?.[0] ?? null)}
                />
              </div>
              <Button type="submit" disabled={saving}>
                {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
