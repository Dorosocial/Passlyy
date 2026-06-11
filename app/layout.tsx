import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'Passly — AI Study Companion for African Students',
  description:
    'Transform your lecture notes, past questions, and study materials into structured summaries, targeted quizzes, and personalised study plans. Built for African university students.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Passly',
  },
  formatDetection: { telephone: false },
  openGraph: {
    title: 'Passly — AI Study Companion for African Students',
    description: 'Turn any notes into exam mastery. Built for African universities.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#6D28D9',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-gray-50 text-gray-900 font-sans">{children}</body>
    </html>
  );
}
