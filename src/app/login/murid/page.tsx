import { LoginPortalForm } from '@/components/auth/login-portal-form';

export default function StudentLoginPage() {
  return (
    <LoginPortalForm
      expectedRole="STUDENT"
      badgeText="Portal Murid"
      heading="Masuk sebagai Murid"
      subheading="Gunakan akun sekolah Anda untuk mengakses Subject, Course, tugas, dan ujian."
    />
  );
}
