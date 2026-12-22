import { Suspense } from 'react';
import { Fraunces, Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import FloatingBottomNav from '@/components/app/FloatingBottomNav';
import PwaClientController from '@/components/app/PwaClientController';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const frauncesSerif = Fraunces({
  variable: '--font-fraunces',
  subsets: ['latin'],
  weight: ['600', '700', '800'],
});

export const metadata = {
  title: 'VPPCOE&VA Smart Campus Navigator',
  description:
    "Mobile-first voice-guided indoor/outdoor campus navigation, live campus map, architectural floor plans, and 3D explorer for Vasantdada Patil Pratishthan's College of Engineering & Visual Arts, Mumbai.",
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'VPP Campus',
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#14161b',
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${frauncesSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#f5f7fc] text-[#14161b]">
        <PwaClientController />
        {children}
        <Suspense fallback={null}>
          <FloatingBottomNav />
        </Suspense>
      </body>
    </html>
  );
}
