import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'WhatsApp Agent — Employee Communication Platform',
  description:
    'AI-powered WhatsApp employee automation platform. Send messages, automate reminders, broadcast updates and get AI-assisted replies.',
  keywords: ['WhatsApp', 'Employee Management', 'Automation', 'AI', 'Business Communication'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="h-screen overflow-hidden bg-white text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
