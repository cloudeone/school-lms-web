import { LoginPortalForm } from '@/components/auth/login-portal-form';

export default function AdminLoginPage() {
  return (
    <LoginPortalForm
      expectedRole="ADMIN"
      badgeText="Portal Admin"
      heading="Masuk Portal Admin"
      subheading="Kelola struktur akademik, pengguna, teacher pool, dan monitoring pembelajaran."
    />
  );
}
