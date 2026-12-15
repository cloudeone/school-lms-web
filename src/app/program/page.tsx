import Link from 'next/link';
import { ArrowLeft, BookOpen, Code2, Cpu, Palette, School } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const PROGRAMS = [
  {
    code: 'RPL',
    name: 'Rekayasa Perangkat Lunak',
    description:
      'Fokus pada pemrograman web, basis data relasional, pemrograman berorientasi objek, dan pengembangan layanan API.',
    icon: Code2,
  },
  {
    code: 'TKJ',
    name: 'Teknik Komputer dan Jaringan',
    description:
      'Fokus pada administrasi sistem jaringan, konfigurasi server Linux, keamanan infrastruktur, dan layanan jaringan.',
    icon: Cpu,
  },
  {
    code: 'DKV',
    name: 'Desain Komunikasi Visual',
    description:
      'Fokus pada perancangan antarmuka digital, tipografi, produksi media grafis, dan komunikasi visual terapan.',
    icon: Palette,
  },
];

export default function ProgramPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="h-16 border-b border-outline-variant bg-surface">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-on-primary">
              <School className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-base font-bold text-on-surface">School LMS</p>
              <p className="text-xs text-text-secondary">SMK Nusantara Digital</p>
            </div>
          </Link>
          <Button asChild size="sm">
            <Link href="/login/murid">Masuk Portal Murid</Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-10 px-4 py-10 lg:px-8">
        <div>
          <Link
            href="/"
            className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary hover:text-on-surface"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-on-surface sm:text-3xl">
            Program Kejuruan &amp; Alur Pembelajaran
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-text-secondary">
            Setiap jurusan memiliki katalog Subject terstruktur dengan Course yang dipetakan secara
            spesifik berdasarkan kelas, semester, dan guru pengampu terdaftar.
          </p>
        </div>

        <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {PROGRAMS.map((prog) => {
            const Icon = prog.icon;
            return (
              <Card key={prog.code}>
                <CardHeader className="flex flex-row items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary-container text-on-primary-container">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-mono text-xs font-semibold text-secondary">{prog.code}</p>
                    <CardTitle>{prog.name}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-text-secondary">{prog.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </section>

        <section className="rounded-lg border border-outline-variant bg-surface p-6">
          <div className="flex items-center gap-2 text-primary">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-lg font-semibold">Alur Akses Course untuk Murid</h2>
          </div>
          <ol className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['1. Subject', 'Buka daftar mata pelajaran induk yang aktif pada semester berjalan.'],
              ['2. Available Courses', 'Lihat penawaran Course yang cocok dengan kelas dan jurusan Anda.'],
              ['3. Access Course', 'Klik Access Course secara eksplisit untuk memasukkan ke My Course.'],
              ['4. Course Workspace', 'Pelajari materi, kumpulkan tugas, ikuti ujian, dan pantau nilai.'],
            ].map(([step, desc]) => (
              <li
                key={step}
                className="rounded-md border border-outline-variant bg-background p-4"
              >
                <p className="text-sm font-semibold text-on-surface">{step}</p>
                <p className="mt-1 text-xs text-text-secondary">{desc}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  );
}
