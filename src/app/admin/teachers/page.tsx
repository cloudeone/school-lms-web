import { AdminUsersView } from '@/components/admin/admin-users-view';
import { AppShell } from '@/components/layout/app-shell';

export default function AdminTeachersPage() {
  return (
    <AppShell requiredRole="ADMIN" title="Manajemen Guru" breadcrumb="Portal Admin / Guru">
      <AdminUsersView fixedRole="TEACHER" />
    </AppShell>
  );
}
