import type { Metadata, Viewport } from 'next';
import './globals.css';
import { EgoProvider } from '@/components/providers/EgoProvider';
import { SplashScreen } from '@/components/layout/SplashScreen';

export const metadata: Metadata = {
  title: 'EGO — Evolve. Grow. Own It.',
  description:
    'Build the person you want to become. Personal development and habit tracking operating system across eight life dimensions.',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/icon-513.png', type: 'image/png' },
      { url: '/favicon.ico' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    shortcut: '/icon-513.png',
  },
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
    <html lang="en" className="bg-[#14110F]" suppressHydrationWarning>
      <body className="bg-[#14110F] font-sans">
        <EgoProvider>
          <SplashScreen />
          {children}
        </EgoProvider>
      </body>
    </html>
  );
}
