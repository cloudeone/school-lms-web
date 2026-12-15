import { AdminUsersView } from '@/components/admin/admin-users-view';
import { AppShell } from '@/components/layout/app-shell';

export default function AdminStudentsPage() {
  return (
    <AppShell requiredRole="ADMIN" title="Manajemen Murid" breadcrumb="Portal Admin / Murid">
      <AdminUsersView fixedRole="STUDENT" />
    </AppShell>
  );
}
