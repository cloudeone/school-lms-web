import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  GraduationCap,
  School,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-20 h-16 border-b border-outline-variant bg-surface">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary text-on-primary">
              <School className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-base font-bold leading-tight text-on-surface">School LMS</p>
              <p className="text-xs text-text-secondary">SMK Nusantara Digital</p>
            </div>
          </Link>

          <nav aria-label="Navigasi Utama" className="hidden items-center gap-6 md:flex">
            <Link href="/" className="text-sm font-medium text-secondary">
              Beranda
            </Link>
            <Link
              href="/program"
              className="text-sm font-medium text-on-surface-subtle hover:text-on-surface"
            >
              Program Kejuruan & Alur Belajar
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
              <Link href="/login/guru">Masuk Guru</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/login/murid">
                <span>Masuk Portal</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="border-b border-outline-variant bg-surface">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 lg:grid-cols-12 lg:px-8 lg:py-20">
            <div className="flex flex-col gap-5 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-primary-container px-3 py-1 text-xs font-medium text-on-primary-container">
                  Tahun Ajaran 2026/2027
                </span>
                <span className="rounded-full bg-secondary-container px-3 py-1 text-xs font-medium text-on-secondary-container">
                  Semester Ganjil
                </span>
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-on-surface sm:text-4xl">
                Sistem Pembelajaran Digital Terpadu untuk SMK Nusantara Digital
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
                Platform manajemen pembelajaran yang menghubungkan Admin, Guru, dan Murid dalam
                satu ruang kerja akademik terstruktur: mulai dari katalog Subject kejuruan, akses
                Course per kelas, materi ajar, tugas, ujian objektif, hingga buku nilai.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button asChild>
                  <Link href="/login/murid">
                    <GraduationCap className="h-4 w-4" aria-hidden="true" />
                    <span>Masuk sebagai Murid</span>
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/login/guru">
                    <UserCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Masuk sebagai Guru</span>
                  </Link>
                </Button>
                <Button variant="ghost" asChild>
                  <Link href="/login/admin">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Portal Admin</span>
                  </Link>
                </Button>
              </div>
            </div>

            <Card className="bg-background lg:col-span-5">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Alur Pembelajaran Resmi</CardTitle>
                  <p className="text-xs text-text-secondary">
                    Struktur akademik berbasis kelas dan jurusan
                  </p>
                </div>
                <span className="rounded-full bg-success-container px-2.5 py-0.5 text-xs font-medium text-on-success-container">
                  Aktif
                </span>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-md border border-outline-variant bg-surface p-3.5">
                  <p className="font-mono text-xs font-medium text-secondary">01. SUBJECT KATALOG</p>
                  <p className="mt-1 text-sm font-medium text-on-surface">
                    Murid memilih mata pelajaran induk sesuai jurusan kejuruan.
                  </p>
                </div>
                <div className="rounded-md border border-outline-variant bg-surface p-3.5">
                  <p className="font-mono text-xs font-medium text-secondary">02. AVAILABLE COURSE</p>
                  <p className="mt-1 text-sm font-medium text-on-surface">
                    Sistem menyaring penawaran Course yang sesuai kelas dan jurusan murid.
                  </p>
                </div>
                <div className="rounded-md border border-outline-variant bg-surface p-3.5">
                  <p className="font-mono text-xs font-medium text-secondary">
                    03. ACCESS COURSE &amp; WORKSPACE
                  </p>
                  <p className="mt-1 text-sm font-medium text-on-surface">
                    Murid mengakses Course secara eksplisit untuk masuk ke My Course, materi, tugas,
                    dan ujian.
                  </p>
                </div>
                <Button variant="outline" className="w-full justify-between" asChild>
                  <Link href="/program">
                    <span>Pelajari Program Kejuruan &amp; Alur Belajar</span>
                    <ArrowRight className="h-4 w-4 text-secondary" aria-hidden="true" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="mx-auto max-w-7xl space-y-6 px-4 py-14 lg:px-8">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-on-surface">
              Akses Portal Sesuai Peran Anda
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Hak akses diverifikasi langsung oleh server berdasarkan akun sekolah yang terdaftar.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <Card className="flex flex-col justify-between">
              <CardContent className="space-y-3 pt-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-md bg-secondary-container text-on-secondary-container">
                  <BookOpen className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-base font-semibold text-on-surface">Portal Murid</h3>
                <p className="text-sm text-text-secondary">
                  Jelajahi Subject, pilih Course sesuai kelas dan jurusan, pelajari materi, kirim
                  tugas, kerjakan ujian terjadwal, dan pantau buku nilai.
                </p>
              </CardContent>
              <div className="px-5 pb-5">
                <Button className="w-full" asChild>
                  <Link href="/login/murid">Masuk Portal Murid</Link>
                </Button>
              </div>
            </Card>

            <Card className="flex flex-col justify-between">
              <CardContent className="space-y-3 pt-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-md bg-primary-container text-on-primary-container">
                  <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-base font-semibold text-on-surface">Portal Guru</h3>
                <p className="text-sm text-text-secondary">
                  Kelola Course yang ditugaskan, unggah materi ajar, periksa pengumpulan tugas, susun
                  bank soal objektif, dan kelola buku nilai kelas.
                </p>
              </CardContent>
              <div className="px-5 pb-5">
                <Button variant="navy" className="w-full" asChild>
                  <Link href="/login/guru">Masuk Portal Guru</Link>
                </Button>
              </div>
            </Card>

            <Card className="flex flex-col justify-between">
              <CardContent className="space-y-3 pt-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-md bg-surface-subtle text-on-surface-subtle">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-base font-semibold text-on-surface">Portal Admin</h3>
                <p className="text-sm text-text-secondary">
                  Kelola pengguna, tahun ajaran, semester, jurusan, kelas, katalog Subject, teacher
                  pool, penugasan guru Course, serta monitoring sekolah.
                </p>
              </CardContent>
              <div className="px-5 pb-5">
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/login/admin">Masuk Portal Admin</Link>
                </Button>
              </div>
            </Card>
          </div>
        </section>
      </main>

      <footer className="border-t border-outline-variant bg-surface py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 sm:flex-row lg:px-8">
          <p className="text-xs text-text-secondary">
            &copy; 2026 SMK Nusantara Digital. School LMS V0.
          </p>
          <div className="flex items-center gap-5 text-xs text-text-secondary">
            <Link href="/" className="hover:text-on-surface">
              Beranda
            </Link>
            <Link href="/program" className="hover:text-on-surface">
              Program Kejuruan
            </Link>
            <Link href="/login" className="hover:text-on-surface">
              Portal Masuk
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
