import { AdminUsersView } from '@/components/admin/admin-users-view';
import { AppShell } from '@/components/layout/app-shell';

export default function AdminUsersPage() {
  return (
    <AppShell requiredRole="ADMIN" title="Manajemen Pengguna" breadcrumb="Portal Admin / Pengguna">
      <AdminUsersView />
    </AppShell>
  );
}
