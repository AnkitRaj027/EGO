import type { Metadata, Viewport } from 'next';
import './globals.css';
import { EgoProvider } from '@/components/providers/EgoProvider';

export const metadata: Metadata = {
  title: 'EGO — Evolve. Grow. Own It.',
  description:
    'Build the person you want to become. Personal development and habit tracking operating system across eight life dimensions.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'EGO',
  },
};

export const viewport: Viewport = {
  themeColor: '#14110F',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans">
        <EgoProvider>{children}</EgoProvider>
      </body>
    </html>
  );
}
