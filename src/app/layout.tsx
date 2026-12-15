import type { Metadata } from 'next';
import { Inter, Source_Code_Pro } from 'next/font/google';
import { AuthProvider } from '@/components/auth/auth-provider';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const sourceCodePro = Source_Code_Pro({
  subsets: ['latin'],
  variable: '--font-source-code-pro',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'School LMS - SMK Nusantara Digital',
  description:
    'Sistem manajemen pembelajaran digital terpadu untuk Admin, Guru, dan Murid di SMK Nusantara Digital.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${inter.variable} ${sourceCodePro.variable}`}>
      <body className="min-h-screen bg-background font-sans text-on-background antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
