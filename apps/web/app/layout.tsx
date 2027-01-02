import './globals.css';
import type { Metadata } from 'next';
import localFont from 'next/font/local';
import SiteHeader from '../components/site-header';

const inter = localFont({
  src: [
    { path: './fonts/inter-latin.woff2', style: 'normal', weight: '100 900' },
    { path: './fonts/inter-latin-italic.woff2', style: 'italic', weight: '100 900' },
  ],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Hotel Booking',
  description: 'Hotel booking frontend for room availability, reservations, and staff dashboard.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <SiteHeader />
        <div className="pb-12">{children}</div>
      </body>
    </html>
  );
}
