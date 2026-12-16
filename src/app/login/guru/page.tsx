import { LoginPortalForm } from '@/components/auth/login-portal-form';

export default function TeacherLoginPage() {
  return (
    <LoginPortalForm
      expectedRole="TEACHER"
      badgeText="Portal Guru"
      heading="Masuk sebagai Guru"
      subheading="Kelola materi ajar, penilaian tugas, bank soal ujian, dan buku nilai kelas."
    />
  );
}
