'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  BookmarkCheck,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileCheck2,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  MonitorCheck,
  School,
  Settings,
  ShieldCheck,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { getHomePathForRole, useAuth } from '@/components/auth/auth-provider';
import { Button } from '@/components/ui/button';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { cn, getInitials } from '@/lib/utils';
import type { Role } from '@/types/lms';

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_BY_ROLE: Record<Role, NavItem[]> = {
  STUDENT: [
    { href: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/student/subjects', label: 'Subject', icon: BookOpen },
    { href: '/student/my-courses', label: 'My Course', icon: BookmarkCheck },
    { href: '/student/assignments', label: 'Tugas', icon: ClipboardList },
    { href: '/student/exams', label: 'Ujian', icon: FileCheck2 },
    { href: '/student/grades', label: 'Nilai', icon: Award },
    { href: '/student/announcements', label: 'Pengumuman', icon: Bell },
    { href: '/student/calendar', label: 'Kalender', icon: Calendar },
    { href: '/student/profile', label: 'Profil', icon: UserCircle },
  ],
  TEACHER: [
    { href: '/teacher/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/teacher/subjects', label: 'Katalog Subject', icon: BookOpen },
    { href: '/teacher/catalog', label: 'Katalog Course', icon: FolderKanban },
    { href: '/teacher/courses', label: 'Course Saya', icon: BookmarkCheck },
    { href: '/teacher/materials', label: 'Materi & Progres', icon: GraduationCap },
    { href: '/teacher/assignments', label: 'Tugas & Penilaian', icon: ClipboardList },
    { href: '/teacher/exams', label: 'Ujian & Bank Soal', icon: FileCheck2 },
    { href: '/teacher/gradebook', label: 'Buku Nilai', icon: Award },
    { href: '/teacher/announcements', label: 'Pengumuman', icon: Bell },
    { href: '/teacher/profile', label: 'Profil', icon: UserCircle },
  ],
  ADMIN: [
    { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/users', label: 'Pengguna', icon: Users },
    { href: '/admin/students', label: 'Murid', icon: GraduationCap },
    { href: '/admin/teachers', label: 'Guru', icon: ShieldCheck },
    { href: '/admin/majors-classes', label: 'Jurusan & Kelas', icon: School },
    { href: '/admin/academic-years', label: 'Tahun Ajaran', icon: Calendar },
    { href: '/admin/subjects', label: 'Subject & Pool', icon: BookOpen },
    { href: '/admin/courses', label: 'Course & Penugasan', icon: FolderKanban },
    { href: '/admin/monitoring', label: 'Monitoring', icon: MonitorCheck },
    { href: '/admin/announcements', label: 'Pengumuman', icon: Bell },
    { href: '/admin/reports', label: 'Laporan', icon: BarChart3 },
    { href: '/admin/settings', label: 'Pengaturan', icon: Settings },
  ],
};

export function AppShell({
  requiredRole,
  title,
  breadcrumb,
  children,
}: {
  requiredRole: Role;
  title: string;
  breadcrumb?: string;
  children: React.ReactNode;
}) {
  const { user, loading, error, refreshProfile, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    if (!loading && !user && !error) {
      const portalSlug =
        requiredRole === 'ADMIN' ? 'admin' : requiredRole === 'TEACHER' ? 'guru' : 'murid';
      router.replace(`/login/${portalSlug}`);
    } else if (!loading && user && user.role !== requiredRole) {
      router.replace(getHomePathForRole(user.role));
    }
  }, [loading, user, error, requiredRole, router]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl p-6">
        <LoadingState message="Memverifikasi sesi pengguna..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-xl p-6">
        <ErrorState message={error} onRetry={() => void refreshProfile()} />
      </div>
    );
  }

  if (!user || user.role !== requiredRole) {
    return (
      <div className="mx-auto max-w-5xl p-6">
        <LoadingState message="Mengalihkan ke portal sesuai peran Anda..." />
      </div>
    );
  }

  const navItems = NAV_BY_ROLE[user.role];

  const SidebarContent = (
    <div className="flex h-full flex-col bg-primary text-on-primary">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        <Link href={getHomePathForRole(user.role)} className="flex items-center gap-3 overflow-hidden">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-secondary text-on-secondary">
            <School className="h-5 w-5" aria-hidden="true" />
          </div>
          {!collapsed ? (
            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-tight">School LMS</p>
              <p className="truncate text-xs text-primary-container">SMK Nusantara Digital</p>
            </div>
          ) : null}
        </Link>
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          aria-label={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
          className="hidden h-9 w-9 items-center justify-center rounded-md text-primary-container hover:bg-white/10 lg:flex"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      <nav aria-label="Navigasi Portal" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                active
                  ? 'bg-secondary text-on-secondary'
                  : 'text-primary-container hover:bg-white/10 hover:text-white',
              )}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!collapsed ? <span className="truncate">{item.label}</span> : null}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-3 rounded-md bg-white/5 px-3 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">
            {getInitials(user.fullName)}
          </div>
          {!collapsed ? (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{user.fullName}</p>
              <p className="truncate font-mono text-xs text-primary-container">
                {user.role === 'STUDENT'
                  ? user.class?.name ?? user.nis ?? 'Murid'
                  : user.role === 'TEACHER'
                    ? user.nip ?? 'Guru'
                    : 'Administrator'}
              </p>
            </div>
          ) : null}
        </div>
        <Button
          variant="ghost"
          onClick={() => void signOut()}
          className="mt-2 w-full justify-start text-primary-container hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!collapsed ? <span>Keluar</span> : null}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-on-background">
      {/* Mobile Sidebar Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-on-background/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[85vw]">{SidebarContent}</aside>
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={() => setMobileOpen(false)}
            className="relative z-10 m-3 flex h-11 w-11 items-center justify-center rounded-md bg-surface text-on-surface"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside
          className={cn(
            'hidden shrink-0 border-r border-outline-variant transition-all lg:block',
            collapsed ? 'w-[72px]' : 'w-[260px]',
          )}
        >
          <div className="sticky top-0 h-screen">{SidebarContent}</div>
        </aside>

        {/* Main Content */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-outline-variant bg-surface px-4 lg:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label="Buka menu navigasi"
                onClick={() => setMobileOpen(true)}
                className="flex h-11 w-11 items-center justify-center rounded-md border border-outline bg-surface text-on-surface lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="min-w-0">
                {breadcrumb ? (
                  <p className="truncate text-xs font-medium text-text-secondary">{breadcrumb}</p>
                ) : null}
                <h1 className="truncate text-lg font-bold tracking-tight text-on-surface sm:text-xl">
                  {title}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href={
                  user.role === 'STUDENT'
                    ? '/student/announcements'
                    : user.role === 'TEACHER'
                      ? '/teacher/announcements'
                      : '/admin/announcements'
                }
                aria-label="Pengumuman"
                className="flex h-11 w-11 items-center justify-center rounded-md border border-outline-variant bg-surface text-on-surface-subtle hover:bg-surface-subtle"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
              </Link>
              <div className="hidden rounded-md border border-outline-variant bg-surface-subtle px-3 py-1.5 text-xs font-medium text-on-surface-subtle sm:block">
                {user.role === 'STUDENT'
                  ? 'Portal Murid'
                  : user.role === 'TEACHER'
                    ? 'Portal Guru'
                    : 'Portal Admin'}
              </div>
            </div>
          </header>

          <main className="flex-1 p-4 lg:p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
